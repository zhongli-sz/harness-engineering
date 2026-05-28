---
description: 列出当前需求所有 feature 任务，按状态分组。
allowed-tools: Read
---

# /req-task:list

读 `tasks/features.json`，按 status 分组展示：

```
== pending (3) ==
  FT-001  新增标签发券 API           service=couponcenter  loc~200
  FT-002  IDL 字段扩展                service=couponcenter  loc~50
  FT-003  vipapi 接入                 service=vipapi         loc~80

== in_progress (1) ==
  FT-004  发券任务调度器              service=couponcenter

== done (2) ==
  FT-005  …
  FT-006  …
```
