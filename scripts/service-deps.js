#!/usr/bin/env node
// scripts/service-deps.js
// 基于 .service-matrix/dependencies.yaml 做服务影响面分析。
//
// 用法：
//   node scripts/service-deps.js <service-name>            # 默认影响面树
//   node scripts/service-deps.js <service-name> --reverse  # 只看反向（谁依赖我）
//   node scripts/service-deps.js <service-name> --json     # JSON 输出
//   node scripts/service-deps.js --module <module>         # 查询某模块下所有服务的依赖
//
// 解析占位符：{business-repo} / {idl-repo} 用 active team 解析

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { resolve: resolveActiveTeam } = require('./resolve-active-team');

const ROOT = path.resolve(__dirname, '..');
const DEPS = path.join(ROOT, '.service-matrix', 'dependencies.yaml');

const args = process.argv.slice(2);
let target = null;
let asReverse = false;
let asJson = false;
let asModule = false;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--reverse') asReverse = true;
  else if (a === '--json') asJson = true;
  else if (a === '--module') { asModule = true; target = args[++i]; }
  else target = a;
}

if (!target) {
  console.error('用法: service-deps.js <service-name> [--reverse|--json]');
  console.error('     service-deps.js --module <module-name>');
  process.exit(2);
}

const doc = yaml.load(fs.readFileSync(DEPS, 'utf8'));
const activeTeam = resolveActiveTeam();

function expand(p) {
  return p
    .replace(/\{business-repo\}/g, `${activeTeam.workspace}/${activeTeam.business_repo}`)
    .replace(/\{idl-repo\}/g, `${activeTeam.workspace}/${activeTeam.idl_repo}`);
}

function reverseDeps(svc) {
  const out = [];
  for (const [name, conf] of Object.entries(doc.services || {})) {
    if ((conf.depends_on || []).includes(svc)) out.push(name);
  }
  return out;
}

function analyze(svc) {
  const conf = doc.services[svc];
  if (!conf) return null;
  const mod = doc.modules[conf.module] || {};
  const teamConf = doc.teams[mod.team] || {};
  return {
    service: svc,
    module: conf.module,
    team: mod.team,
    business_repo: teamConf.business_repo || doc.business_repo,
    repo_path: conf.repo_path,
    repo_path_expanded: expand(conf.repo_path || ''),
    idl_required: !!conf.idl_required,
    description: conf.description || '',
    direct_deps: conf.depends_on || [],
    reverse_deps: reverseDeps(svc),
  };
}

function printOne(a) {
  console.log(`\n=== Impact Analysis: ${a.service} ===\n`);
  console.log(`  module     : ${a.module}`);
  console.log(`  team       : ${a.team}`);
  console.log(`  repo_path  : ${a.repo_path}`);
  console.log(`             → ${a.repo_path_expanded}`);
  console.log(`  IDL needed : ${a.idl_required ? 'YES' : 'no'}`);
  console.log(`  desc       : ${a.description}`);
  console.log('');
  console.log('[Direct deps] 我依赖：');
  if (a.direct_deps.length === 0) console.log('  （无）');
  else for (const d of a.direct_deps) {
    const dc = doc.services[d] || {};
    console.log(`  - ${d}  (module=${dc.module || '?'}${dc.idl_required ? ', IDL' : ''})`);
  }
  console.log('');
  console.log('[Reverse deps] 依赖我的服务：');
  if (a.reverse_deps.length === 0) console.log('  （无）');
  else for (const d of a.reverse_deps) {
    const dc = doc.services[d] || {};
    console.log(`  - ${d}  (module=${dc.module || '?'})`);
  }
  if (a.idl_required) {
    console.log('\n[IDL] 该服务变更需同步 IDL 仓');
    console.log(`  → 在 ${activeTeam.idl_repo} 仓建同名分支 feature/{devops-name}/{tapd-id}`);
  }
  // 跨团队提示
  const crossTeams = new Set();
  for (const d of [...a.direct_deps, ...a.reverse_deps]) {
    const dc = doc.services[d];
    if (!dc) continue;
    const dt = (doc.modules[dc.module] || {}).team;
    if (dt && dt !== a.team) crossTeams.add(dt);
  }
  if (crossTeams.size > 0) {
    console.log('\n[Cross-team] 涉及跨团队协调：');
    for (const t of crossTeams) console.log(`  - ${t}`);
  }
}

if (asModule) {
  const mod = doc.modules[target];
  if (!mod) {
    console.error(`未知模块: ${target}`);
    process.exit(2);
  }
  const services = Object.entries(doc.services).filter(([, c]) => c.module === target).map(([n]) => n);
  console.log(`\n=== Module: ${target} (team=${mod.team}) ===\n`);
  console.log(`services: [${services.join(', ')}]\n`);
  for (const s of services) {
    const a = analyze(s);
    if (asJson) console.log(JSON.stringify(a, null, 2));
    else printOne(a);
  }
  process.exit(0);
}

const a = analyze(target);
if (!a) {
  console.error(`未知服务: ${target}`);
  process.exit(2);
}

if (asJson) {
  console.log(JSON.stringify(a, null, 2));
} else if (asReverse) {
  console.log(`\n=== Reverse Deps: ${target} ===\n`);
  if (a.reverse_deps.length === 0) console.log('（无服务依赖我）');
  else for (const d of a.reverse_deps) console.log(`  - ${d}`);
} else {
  printOne(a);
}
