#!/usr/bin/env node
// scripts/traceability-check.js
// 实现 traceability-spec.md 中 T1~T5 五项校验。
//
// 用法：
//   node scripts/traceability-check.js <project>/<requirement-id> [--gate 3.3|4.2|4.4]
//   --gate 决定运行哪个子集：
//       3.3  → T1 (REQ→DEC)
//       4.2  → T1 + T2 (DEC→FT)
//       4.4  → T1 + T2 + T3 (FT→commit) + T4 (FT→review) + T5 (反向)
//       缺省 → 全部 T1~T5
//
// 退出码：0 通过；非 0 失败。

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const reqArg = process.argv[2];
const gateIdx = process.argv.indexOf('--gate');
const gate = gateIdx >= 0 ? process.argv[gateIdx + 1] : null;

if (!reqArg) {
  console.error('用法: traceability-check.js <project>/<requirement-id> [--gate 3.3|4.2|4.4]');
  process.exit(2);
}

const REQ_DIR = path.join(ROOT, 'requirements', reqArg);
if (!fs.existsSync(REQ_DIR)) {
  console.error(`需求目录不存在: ${REQ_DIR}`);
  process.exit(2);
}

const REQ_MD = path.join(REQ_DIR, 'requirement.md');
const DET_MD = path.join(REQ_DIR, 'detail-design.md');
const FEAT_JSON = path.join(REQ_DIR, 'tasks', 'features.json');
const REVIEWS_DIR = path.join(REQ_DIR, 'reviews');

const ANSI = { red: s => `\x1b[31m${s}\x1b[0m`, green: s => `\x1b[32m${s}\x1b[0m`, yellow: s => `\x1b[33m${s}\x1b[0m`, bold: s => `\x1b[1m${s}\x1b[0m` };

const findings = [];
let overallPass = true;

function extractIds(text, prefix) {
  const re = new RegExp(`${prefix}-\\d{3,}`, 'g');
  return Array.from(new Set((text.match(re) || [])));
}

function readOrFail(p, who) {
  if (!fs.existsSync(p)) {
    findings.push({ check: who, verdict: 'FAIL', detail: `缺失文件: ${p}` });
    overallPass = false;
    return null;
  }
  return fs.readFileSync(p, 'utf8');
}

// ----- T1: REQ → DEC -----
function checkT1() {
  const req = readOrFail(REQ_MD, 'T1');
  const det = readOrFail(DET_MD, 'T1');
  if (!req || !det) return;
  const reqs = extractIds(req, 'REQ');
  // 解析所有 DEC 块的 traces_to
  const decTraces = {};
  const decRe = /###?\s+(DEC-\d{3,})[\s\S]*?(?=\n##|\n###|$)/g;
  let m;
  while ((m = decRe.exec(det))) {
    const decId = m[1];
    const block = m[0];
    const tt = (block.match(/traces_to[^[]*\[([^\]]*)\]/) || [, ''])[1];
    const ids = tt.match(/REQ-\d{3,}/g) || [];
    decTraces[decId] = ids;
  }
  const coveredReqs = new Set();
  for (const [, ids] of Object.entries(decTraces)) ids.forEach(r => coveredReqs.add(r));

  const missed = reqs.filter(r => !coveredReqs.has(r));
  if (missed.length === 0) {
    findings.push({ check: 'T1 REQ→DEC', verdict: 'PASS', detail: `${reqs.length}/${reqs.length} covered` });
  } else {
    overallPass = false;
    findings.push({ check: 'T1 REQ→DEC', verdict: 'FAIL', detail: `未被覆盖的 REQ: ${missed.join(', ')}` });
  }
  return { reqs, decTraces };
}

// ----- T2: DEC → FT -----
function checkT2(t1) {
  if (!fs.existsSync(FEAT_JSON)) {
    findings.push({ check: 'T2 DEC→FT', verdict: 'FAIL', detail: `缺失 tasks/features.json` });
    overallPass = false;
    return null;
  }
  const feats = JSON.parse(fs.readFileSync(FEAT_JSON, 'utf8'));
  const decsInDet = Object.keys(t1?.decTraces || {});
  const decReferenced = new Set();
  for (const f of feats.features || []) {
    for (const t of f.traces_to || []) {
      if (/^DEC-\d{3,}$/.test(t)) decReferenced.add(t);
    }
  }
  const missed = decsInDet.filter(d => !decReferenced.has(d));
  if (missed.length === 0) {
    findings.push({ check: 'T2 DEC→FT', verdict: 'PASS', detail: `${decsInDet.length}/${decsInDet.length} DEC 有 FT 引用` });
  } else {
    overallPass = false;
    findings.push({ check: 'T2 DEC→FT', verdict: 'FAIL', detail: `未被 FT 引用的 DEC: ${missed.join(', ')}` });
  }
  return feats;
}

// ----- T3: FT(status=done) → commit -----
function checkT3(feats) {
  if (!feats) return;
  const done = (feats.features || []).filter(f => f.status === 'done');
  if (done.length === 0) {
    findings.push({ check: 'T3 FT→commit', verdict: 'SKIP', detail: '无 done 状态 feature，跳过' });
    return;
  }
  let cwd;
  try { cwd = execSync('git rev-parse --show-toplevel', { cwd: ROOT }).toString().trim(); } catch { cwd = ROOT; }
  const missed = [];
  for (const f of done) {
    let log = '';
    try {
      log = execSync(`git log --all --grep="(${f.id})" --oneline`, { cwd, encoding: 'utf8' });
    } catch {}
    if (!log.trim()) missed.push(f.id);
  }
  if (missed.length === 0) {
    findings.push({ check: 'T3 FT→commit', verdict: 'PASS', detail: `${done.length}/${done.length} done feature 有 commit` });
  } else {
    overallPass = false;
    findings.push({ check: 'T3 FT→commit', verdict: 'FAIL', detail: `done 但找不到 commit 的 FT: ${missed.join(', ')}` });
  }
}

// ----- T4: FT(done) → review covers -----
function checkT4(feats) {
  if (!feats) return;
  const done = (feats.features || []).filter(f => f.status === 'done');
  if (done.length === 0) {
    findings.push({ check: 'T4 FT→review', verdict: 'SKIP', detail: '无 done 状态 feature，跳过' });
    return;
  }
  if (!fs.existsSync(REVIEWS_DIR)) {
    overallPass = false;
    findings.push({ check: 'T4 FT→review', verdict: 'FAIL', detail: `缺失 reviews/ 目录` });
    return;
  }
  const reviewed = new Set();
  for (const fname of fs.readdirSync(REVIEWS_DIR)) {
    if (!fname.endsWith('.md')) continue;
    const txt = fs.readFileSync(path.join(REVIEWS_DIR, fname), 'utf8');
    const covers = (txt.match(/\*\*covers\*\*[^[]*\[([^\]]*)\]/) || [, ''])[1];
    (covers.match(/FT-\d{3,}/g) || []).forEach(id => reviewed.add(id));
  }
  const missed = done.filter(f => !reviewed.has(f.id)).map(f => f.id);
  if (missed.length === 0) {
    findings.push({ check: 'T4 FT→review', verdict: 'PASS', detail: `${done.length}/${done.length} done feature 已被 review 覆盖` });
  } else {
    overallPass = false;
    findings.push({ check: 'T4 FT→review', verdict: 'FAIL', detail: `done 但缺 review 覆盖的 FT: ${missed.join(', ')}` });
  }
}

// ----- T5: 反向断链 -----
function checkT5(t1, feats) {
  if (!t1 || !feats) return;
  const decs = new Set(Object.keys(t1.decTraces));
  const reqs = new Set(t1.reqs);
  const badRefs = [];
  for (const f of feats.features || []) {
    for (const t of f.traces_to || []) {
      if (/^DEC-/.test(t) && !decs.has(t)) badRefs.push(`${f.id} → ${t}（DEC 不存在）`);
      if (/^REQ-/.test(t) && !reqs.has(t)) badRefs.push(`${f.id} → ${t}（REQ 不存在）`);
    }
  }
  if (badRefs.length === 0) {
    findings.push({ check: 'T5 reverse', verdict: 'PASS', detail: '无悬空引用' });
  } else {
    overallPass = false;
    findings.push({ check: 'T5 reverse', verdict: 'FAIL', detail: badRefs.join('; ') });
  }
}

const include = {
  T1: true,
  T2: !gate || ['4.2', '4.4'].includes(gate),
  T3: !gate || gate === '4.4',
  T4: !gate || gate === '4.4',
  T5: !gate || ['4.2', '4.4'].includes(gate),
};

const t1 = include.T1 ? checkT1() : null;
const feats = include.T2 ? checkT2(t1) : (fs.existsSync(FEAT_JSON) ? JSON.parse(fs.readFileSync(FEAT_JSON, 'utf8')) : null);
if (include.T3) checkT3(feats);
if (include.T4) checkT4(feats);
if (include.T5) checkT5(t1, feats);

console.log(ANSI.bold(`\n== Traceability Check :: ${reqArg}${gate ? ` (gate ${gate})` : ''} ==\n`));
for (const f of findings) {
  const color = f.verdict === 'PASS' ? ANSI.green : (f.verdict === 'SKIP' ? ANSI.yellow : ANSI.red);
  console.log(`[${color(f.verdict.padEnd(4))}] ${f.check.padEnd(18)} ${f.detail}`);
}
console.log();
console.log(`OVERALL: ${overallPass ? ANSI.green('PASS') : ANSI.red('FAIL')}\n`);

process.exit(overallPass ? 0 : 1);
