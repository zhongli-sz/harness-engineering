#!/usr/bin/env node
// scripts/yaml-get.js
// 简易 YAML 取值工具，替代 yq。
// 用法：node scripts/yaml-get.js <file> <dot.path>
//   例: node scripts/yaml-get.js .service-matrix/dependencies.yaml services.couponcenter.repo_path

const fs = require('fs');
const yaml = require('js-yaml');

const [, , file, dotPath] = process.argv;
if (!file || !dotPath) {
  console.error('用法: yaml-get.js <file> <dot.path>');
  process.exit(2);
}

const doc = yaml.load(fs.readFileSync(file, 'utf8'));
const parts = dotPath.split('.');
let cur = doc;
for (const p of parts) {
  if (cur == null) break;
  cur = cur[p];
}
if (cur == null) {
  process.exit(1);
}
if (typeof cur === 'object') {
  console.log(JSON.stringify(cur));
} else {
  console.log(cur);
}
