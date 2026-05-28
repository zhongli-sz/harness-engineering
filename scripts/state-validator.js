#!/usr/bin/env node
// scripts/state-validator.js
// 校验 requirements/{project}/{req-id}/state.json 的合法性。
//
// 校验项：
//   - JSON 合法
//   - 必填字段齐全（requirement_id, project, current_stage, passed_gates, branch）
//   - current_stage 在合法阶段集合中
//   - passed_gates 是合法门禁 ID 集合的子集
//   - 阶段顺序合理（不能 4.4 还说没过 4.3）
//   - branch 格式合规
//
// 用法：
//   node scripts/state-validator.js <project>/<req-id>

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const arg = process.argv[2];
if (!arg) {
  console.error('用法: state-validator.js <project>/<req-id>');
  process.exit(2);
}
const STATE = path.join(ROOT, 'requirements', arg, 'state.json');
if (!fs.existsSync(STATE)) {
  console.error(`state.json 不存在: ${STATE}`);
  process.exit(2);
}

const STAGES = ['1.1', '2.1', '2.2', '3.1', '3.2', '3.3', '4.1', '4.2', '4.3', '4.4', '5.1', '5.2', '5.3'];
const GATES = ['2.2', '3.3', '4.2', '4.3'];
const STAGE_REQUIRES = {
  '3.1': ['2.2'],
  '3.2': ['2.2'],
  '3.3': ['2.2'],
  '4.1': ['2.2', '3.3'],
  '4.2': ['2.2', '3.3'],
  '4.3': ['2.2', '3.3', '4.2'],
  '4.4': ['2.2', '3.3', '4.2', '4.3'],
  '5.1': ['2.2', '3.3', '4.2', '4.3'],
  '5.2': ['2.2', '3.3', '4.2', '4.3'],
  '5.3': ['2.2', '3.3', '4.2', '4.3'],
};
const BRANCH_RE = /^feature\/[^/]+\/[A-Za-z0-9_-]+$/;

let state;
try {
  state = JSON.parse(fs.readFileSync(STATE, 'utf8'));
} catch (e) {
  console.error(`JSON 不合法: ${e.message}`);
  process.exit(1);
}

const errors = [];
const warns = [];

for (const k of ['requirement_id', 'project', 'current_stage', 'passed_gates']) {
  if (!(k in state)) errors.push(`缺字段: ${k}`);
}

if (state.current_stage && !STAGES.includes(state.current_stage)) {
  errors.push(`current_stage 非法: ${state.current_stage}（合法: ${STAGES.join(', ')}）`);
}

if (Array.isArray(state.passed_gates)) {
  for (const g of state.passed_gates) {
    if (!GATES.includes(g)) errors.push(`passed_gates 含非法门禁: ${g}`);
  }
  const required = STAGE_REQUIRES[state.current_stage] || [];
  for (const r of required) {
    if (!state.passed_gates.includes(r)) {
      errors.push(`current_stage=${state.current_stage} 要求已通过 ${r}，但 passed_gates 中缺失`);
    }
  }
} else {
  errors.push('passed_gates 必须是数组');
}

if (state.branch) {
  if (!BRANCH_RE.test(state.branch)) {
    errors.push(`branch 格式不合规: ${state.branch}（应为 feature/{devops-name}/{tapd-id}）`);
  }
}

if (errors.length === 0) {
  console.log(`[ OK ] state.json 合法（current_stage=${state.current_stage}, passed_gates=[${(state.passed_gates || []).join(',')}]）`);
  process.exit(0);
} else {
  console.error(`[FAIL] state.json 校验失败：`);
  for (const e of errors) console.error(`  - ${e}`);
  for (const w of warns) console.error(`  [WARN] ${w}`);
  process.exit(1);
}
