---
description: 列出本仓所有需求，按状态分组。
allowed-tools: Read, Glob
---

# /requirement:list

扫描 `requirements/{project}/*/state.json`，按 `current_stage` 与 `passed_gates` 分组：

```
== 进行中 (3) ==
  T12345  campaign 标签发券          stage=4.4 (2/4 FT done)
  T98765  vip 续费提醒优化           stage=3.2
  PROTO-1 营销 AI 助手探索 [PROT]    stage=2.2

== 已完成 (12) ==
  T11111  ... 
```

参数：

- `--project <name>`：仅列某项目
- `--owner <user>`：仅列某负责人
- `--stage <id>`：仅列某阶段
- `--prototype`：仅列原型需求
- `--fast-track`：仅列 fast_track 需求
