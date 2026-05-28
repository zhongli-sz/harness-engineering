#!/usr/bin/env node
// scripts/gate-parser.js
// 解析门禁结论 markdown 文件，返回结构化 JSON。
// 文件格式定义见 context/harness-framework/main-process-numbering.md §4。
//
// 用法：
//   node scripts/gate-parser.js <gate-file.md>          # 输出 JSON
//   node scripts/gate-parser.js <gate-file.md> --verdict # 仅输出 verdict (PASSED/...)
//   node scripts/gate-parser.js --scan <requirement-dir> # 扫描所有 gates/*.md

const fs = require('fs');
const path = require('path');

function parseGateFile(file) {
  const txt = fs.readFileSync(file, 'utf8');
  // 标题：# Gate <id> <name>
  const titleM = txt.match(/^#\s+Gate\s+(\S+)\s+(.+?)$/m);
  // 结论：- **结论**: PASSED|NEEDS_REWORK|BLOCKED
  const verdictM = txt.match(/\*\*结论\*\*\s*[:：]\s*(PASSED|NEEDS_REWORK|BLOCKED)/);
  const tsM = txt.match(/\*\*审查时间\*\*\s*[:：]\s*(\S.+?)$/m);
  const reviewerM = txt.match(/\*\*审查者\*\*\s*[:：]\s*(.+?)$/m);
  // 覆盖条目（计数 [x] / [ ]）
  const checks = [];
  const re = /-\s*\[([ xX])\]\s*(.+?)$/gm;
  let m;
  while ((m = re.exec(txt))) {
    checks.push({ done: m[1].toLowerCase() === 'x', text: m[2].trim() });
  }
  return {
    file: path.basename(file),
    gate_id: titleM ? titleM[1] : null,
    gate_name: titleM ? titleM[2].trim() : null,
    verdict: verdictM ? verdictM[1] : null,
    timestamp: tsM ? tsM[1].trim() : null,
    reviewer: reviewerM ? reviewerM[1].trim() : null,
    checks,
    checks_total: checks.length,
    checks_done: checks.filter(c => c.done).length,
  };
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('用法: gate-parser.js <gate-file.md> [--verdict]');
  console.error('     gate-parser.js --scan <requirement-dir>');
  process.exit(2);
}

if (args[0] === '--scan') {
  const dir = path.resolve(args[1]);
  const gatesDir = path.join(dir, 'gates');
  if (!fs.existsSync(gatesDir)) {
    console.error(`gates/ 目录不存在: ${gatesDir}`);
    process.exit(2);
  }
  const results = fs.readdirSync(gatesDir)
    .filter(f => f.endsWith('.md'))
    .map(f => parseGateFile(path.join(gatesDir, f)));
  console.log(JSON.stringify(results, null, 2));
  // 整体退出码：任一非 PASSED 则非 0
  const bad = results.find(r => r.verdict && r.verdict !== 'PASSED');
  process.exit(bad ? 1 : 0);
}

const file = path.resolve(args[0]);
if (!fs.existsSync(file)) {
  console.error(`文件不存在: ${file}`);
  process.exit(2);
}
const r = parseGateFile(file);
if (args.includes('--verdict')) {
  console.log(r.verdict || 'UNKNOWN');
} else {
  console.log(JSON.stringify(r, null, 2));
}
process.exit(r.verdict === 'PASSED' ? 0 : 1);
