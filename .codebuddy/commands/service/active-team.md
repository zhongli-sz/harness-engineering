---
description: 显示或切换当前 Active Team。
argument-hint: [--set <team-name>]
allowed-tools: Read, Write, Edit, Bash
---

# /service:active-team

## 显示当前

`/service:active-team`

```
ACTIVE_TEAM=demo-team  （来源：default_team in dependencies.yaml）
WORKSPACE=..
BUSINESS=demo-business-repo  →  ../demo-business-repo
IDL=demo-idl-repo            →  ../demo-idl-repo
```

## 切换

`/service:active-team --set partner-team`

把 `.harness/local.yaml` 的 `active_team` 改为 `partner-team`（gitignored，只影响本机）。

> 临时切换不改文件：`HARNESS_TEAM=partner-team` 命令前缀即可。
