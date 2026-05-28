---
description: 列出当前需求所有未清债务（state.json pending_debts），按 due_at 排序。
allowed-tools: Read
---

# /req-task:debt-list

读 state.json `pending_debts`，输出按 due_at 升序：

```
DEBT-001  补 C2.2.7 风险章节       source=fast_track-20260528  due=2026-06-04 [open]
DEBT-002  补 dead-letter 单测       source=4.4-review WARN      due=2026-06-01 [in_progress]
```

CI 会读取此命令的输出阻塞需求推进。
