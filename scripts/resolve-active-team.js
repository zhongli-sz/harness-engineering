#!/usr/bin/env node
// scripts/resolve-active-team.js
// 解析 Active Team 与对应的 business_repo / idl_repo。
//
// 优先级（前者覆盖后者）：
//   1. $HARNESS_TEAM 环境变量
//   2. .harness/local.yaml 中的 active_team
//   3. .service-matrix/dependencies.yaml 中的 default_team
//
// 用法：
//   node scripts/resolve-active-team.js                 # 输出 JSON: {team, business_repo, idl_repo, source}
//   node scripts/resolve-active-team.js --field team    # 仅输出 team
//   node scripts/resolve-active-team.js --field business_repo
//   node scripts/resolve-active-team.js --field idl_repo
//   node scripts/resolve-active-team.js --explain       # 人类可读说明

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const ROOT = path.resolve(__dirname, '..');
const DEPS = path.join(ROOT, '.service-matrix', 'dependencies.yaml');
const LOCAL = path.join(ROOT, '.harness', 'local.yaml');

function loadYaml(p) {
  if (!fs.existsSync(p)) return null;
  try {
    return yaml.load(fs.readFileSync(p, 'utf8'));
  } catch (e) {
    console.error(`[resolve-active-team] 解析失败 ${p}: ${e.message}`);
    process.exit(2);
  }
}

function resolve() {
  const deps = loadYaml(DEPS);
  if (!deps) {
    console.error(`[resolve-active-team] 缺失 ${DEPS}`);
    process.exit(2);
  }

  const local = loadYaml(LOCAL);
  let team = null;
  let source = null;

  if (process.env.HARNESS_TEAM) {
    team = process.env.HARNESS_TEAM;
    source = '$HARNESS_TEAM';
  } else if (local && local.active_team) {
    team = local.active_team;
    source = '.harness/local.yaml';
  } else if (deps.default_team) {
    team = deps.default_team;
    source = 'dependencies.yaml#default_team';
  }

  if (!team) {
    console.error('[resolve-active-team] 无法确定 active team（env / local / default 均缺失）');
    process.exit(2);
  }

  const teamConf = (deps.teams || {})[team];
  if (!teamConf) {
    console.error(`[resolve-active-team] team "${team}" 不在 teams: 块中（来源：${source}）`);
    process.exit(2);
  }

  return {
    team,
    business_repo: teamConf.business_repo || deps.business_repo,
    idl_repo: teamConf.idl_repo || deps.idl_repo,
    source,
    workspace: deps.workspace,
  };
}

function main() {
  const args = process.argv.slice(2);
  const result = resolve();

  if (args.includes('--explain')) {
    console.log(`active team = ${result.team}`);
    console.log(`  source        : ${result.source}`);
    console.log(`  business_repo : ${result.business_repo}`);
    console.log(`  idl_repo      : ${result.idl_repo}`);
    console.log(`  workspace     : ${result.workspace}`);
    return;
  }

  const fieldIdx = args.indexOf('--field');
  if (fieldIdx >= 0) {
    const field = args[fieldIdx + 1];
    if (!field || !(field in result)) {
      console.error(`[resolve-active-team] --field 缺失或无效：${field}`);
      process.exit(2);
    }
    console.log(result[field]);
    return;
  }

  console.log(JSON.stringify(result, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { resolve };
