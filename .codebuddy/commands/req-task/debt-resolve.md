---
description: 标记 pending_debts 中某条已解决（必须 cite 证据）。
argument-hint: <debt-id> <evidence-path-or-commit>
allowed-tools: Read, Write, Edit, Bash
---

# /req-task:debt-resolve

委派 `requirement-debt-tracker` Skill：

1. 校验 debt-id 存在且 status != resolved
2. 校验 evidence 真实存在（commit hash 在历史里 / 文件路径有效）
3. 把对应 debt 从 `state.json.pending_debts` 移到 `state.json.resolved_debts`
4. 记录 `resolved_at` + `evidence`
5. 写入 notes 一条 audit 记录

用例：

```
/req-task:debt-resolve DEBT-001 reviews/2026-06-02-1100.md
/req-task:debt-resolve DEBT-002 a1b2c3d
```

反模式（拒绝执行）：

- evidence 字段为空
- 直接改 due_at 想"延期"（应该用 `/req-task:debt-reschedule` 并写理由）
