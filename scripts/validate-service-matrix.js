#!/usr/bin/env node
// scripts/validate-service-matrix.js
// 校验 .service-matrix/dependencies.yaml 完整性 + Active Team 解析 + IDL 一致性。
//
// 退出码：0 通过；非 0 失败。
//
// 校验项：
//   1. 顶层必填字段
//   2. default_team 在 teams 中
//   3. modules.*.team 在 teams 中
//   4. services.*.module 在 modules 中
//   5. services.*.repo_path 占位符合法
//   6. services.*.depends_on 引用的服务存在
//   7. 无环依赖
//   8. idl_required: true 的服务，对应 team 必须配置 idl_repo
//   9. Active Team 三级解析路径可达
//  10. teams.*.business_repo / idl_repo 与顶层不冲突时优先使用 team 级

const fs = require('fs');
const path = require('path');

let yaml;
try {
  yaml = require('js-yaml');
} catch (e) {
  console.error('需要 js-yaml：npm install');
  process.exit(2);
}

const ROOT = path.join(__dirname, '..');
const FILE = path.join(ROOT, '.service-matrix', 'dependencies.yaml');
const LOCAL_YAML = path.join(ROOT, '.harness', 'local.yaml');

const PATH_PLACEHOLDERS = new Set([
  '{business-repo}',
  '{business-repo-name}',
  '{idl-repo}',
  '{idl-repo-name}',
  '{project-name}',
  '{requirement-id}',
  '{module-name}',
  '{service-name}',
  '{devops-name}',
  '{tapd-id}',
]);

let fails = 0;
let warns = 0;
function fail(msg) { console.error(`[FAIL] ${msg}`); fails++; }
function warn(msg) { console.warn(`[WARN] ${msg}`); warns++; }
function ok(msg) { console.log(`[ OK ] ${msg}`); }
function info(msg) { console.log(`[INFO] ${msg}`); }

function safeLoad(p) {
  if (!fs.existsSync(p)) return null;
  try { return yaml.load(fs.readFileSync(p, 'utf8')); }
  catch (e) { fail(`YAML 解析失败 ${p}: ${e.message}`); return null; }
}

function main() {
  if (!fs.existsSync(FILE)) {
    fail(`缺失文件: ${FILE}`);
    process.exit(1);
  }

  const doc = safeLoad(FILE);
  if (!doc) process.exit(1);

  // 1) 顶层必填字段
  for (const key of ['workspace', 'business_repo', 'idl_repo', 'default_team', 'teams', 'modules', 'services']) {
    if (!(key in doc)) fail(`顶层缺字段: ${key}`);
  }

  // 2) default_team 在 teams 中
  if (doc.teams && !(doc.default_team in doc.teams)) {
    fail(`default_team "${doc.default_team}" 不在 teams 中`);
  }

  // 3) modules.*.team 在 teams 中
  for (const [m, conf] of Object.entries(doc.modules || {})) {
    if (!(conf.team in (doc.teams || {}))) {
      fail(`module ${m} 引用了不存在的 team: ${conf.team}`);
    }
  }

  const serviceNames = new Set(Object.keys(doc.services || {}));

  // 4-6) services 字段
  for (const [s, conf] of Object.entries(doc.services || {})) {
    if (!(conf.module in (doc.modules || {}))) {
      fail(`service ${s} 引用了不存在的 module: ${conf.module}`);
    }
    if (!conf.repo_path) {
      fail(`service ${s} 缺 repo_path`);
    } else {
      const placeholders = [...conf.repo_path.matchAll(/\{[a-z][a-z0-9_-]*\}/g)].map(m => m[0]);
      for (const p of placeholders) {
        if (!PATH_PLACEHOLDERS.has(p)) {
          fail(`service ${s} repo_path 含非法占位符: ${p}`);
        }
      }
    }
    for (const dep of (conf.depends_on || [])) {
      if (!serviceNames.has(dep)) fail(`service ${s} depends_on 引用了不存在的服务: ${dep}`);
    }
  }

  // 7) 环依赖
  function hasCycleFrom(start) {
    const visited = new Set();
    const stack = new Set();
    function dfs(n) {
      if (stack.has(n)) return [n];
      if (visited.has(n)) return null;
      visited.add(n);
      stack.add(n);
      for (const dep of (doc.services[n]?.depends_on || [])) {
        const r = dfs(dep);
        if (r) return [n, ...r];
      }
      stack.delete(n);
      return null;
    }
    return dfs(start);
  }
  for (const s of serviceNames) {
    const cycle = hasCycleFrom(s);
    if (cycle) { fail(`检测到环依赖: ${cycle.join(' → ')}`); break; }
  }

  // 8) idl_required 服务必须有 idl_repo（按 team 解析）
  for (const [s, conf] of Object.entries(doc.services || {})) {
    if (conf.idl_required !== true) continue;
    const teamName = doc.modules[conf.module]?.team;
    const team = (doc.teams || {})[teamName] || {};
    const teamIdl = team.idl_repo;
    const rootIdl = doc.idl_repo;
    if (!teamIdl && !rootIdl) {
      fail(`service ${s} idl_required=true，但 team ${teamName} 与顶层均未配置 idl_repo`);
    }
  }

  // 9) Active Team 三级解析
  const envTeam = process.env.HARNESS_TEAM || null;
  const localTeam = safeLoad(LOCAL_YAML)?.active_team || null;
  const activeTeam = envTeam || localTeam || doc.default_team;
  info(`Active Team 解析: HARNESS_TEAM=${envTeam || '(unset)'} > local.yaml=${localTeam || '(unset)'} > default_team=${doc.default_team} → 当前: ${activeTeam}`);
  if (!doc.teams[activeTeam]) {
    fail(`Active Team "${activeTeam}" 不在 teams 中`);
  } else {
    const team = doc.teams[activeTeam];
    const business = team.business_repo || doc.business_repo;
    const idl = team.idl_repo || doc.idl_repo;
    if (!business) fail(`Active Team ${activeTeam} 无法解析 business_repo`);
    if (!idl) warn(`Active Team ${activeTeam} 未配置 idl_repo（如果团队不涉及 IDL 可忽略）`);
  }

  // 10) team 级 business/idl 覆盖告警
  for (const [t, conf] of Object.entries(doc.teams || {})) {
    if (conf.business_repo && conf.business_repo !== doc.business_repo) {
      info(`team ${t} 使用独立 business_repo: ${conf.business_repo}（覆盖顶层 ${doc.business_repo}）`);
    }
    if (conf.idl_repo && conf.idl_repo !== doc.idl_repo) {
      info(`team ${t} 使用独立 idl_repo: ${conf.idl_repo}（覆盖顶层 ${doc.idl_repo}）`);
    }
  }

  if (fails === 0) {
    ok(`service-matrix 校验通过：${Object.keys(doc.services || {}).length} 个服务，${Object.keys(doc.modules || {}).length} 个模块，${Object.keys(doc.teams || {}).length} 个团队`);
    if (warns > 0) {
      console.log(`  （${warns} 个警告，不阻塞）`);
    }
    process.exit(0);
  } else {
    console.error(`\n校验失败：${fails} 个 FAIL，请修复后重试。`);
    process.exit(1);
  }
}

main();
