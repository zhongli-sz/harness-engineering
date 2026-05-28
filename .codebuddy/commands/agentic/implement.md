---
description: 触发 feature-implementer Agent，按 FT 实际写代码（含微拆 + 测试 + commit）。
argument-hint: <FT-id>
allowed-tools: Read, Write, Edit, Bash, Task
---

# /agentic:implement

委派 `feature-implementer` Agent 接手指定 FT 的实际编码：

1. 调度 `requirement-session-restorer` Skill 拉全量上下文
2. 委派 `feature-lifecycle-manager` Skill 标 FT 为 `in_progress`
3. 微拆 → 循环（实现 → 测试 → 本地 lint → commit）
4. 调度 `code-review-preparer` Agent 跑 8 维度
5. PASSED 后委派 `feature-lifecycle-manager` 标 done

用例：

```
/agentic:implement FT-002
```

前置条件：

- state.json `current_stage == "4.4"`
- gate 4.2 与 4.3 已 PASS
- 没有未清的 P0 pending_debts
