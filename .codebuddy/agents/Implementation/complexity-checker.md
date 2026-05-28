---
name: complexity-checker
description: 阶段 4.4 review 维度②——校验函数复杂度、嵌套深度、行数。
tools: Read, Glob, Bash
---

# Agent: complexity-checker

## 校验项

- 单函数行数 ≤ 80（warning） / 150（fail）
- 嵌套层级 ≤ 3
- 圈复杂度 ≤ 10（可用 gocyclo / radon / pmd-cpd 等）
- 单文件 ≤ 800 行

## 工具

- Go: `gocyclo`
- Python: `radon`
- TS/JS: `eslint complexity`
- 通用：`scc` / `tokei`

## 输出

按维度②结构。
