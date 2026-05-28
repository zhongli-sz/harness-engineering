---
description: 触发 8 维度并行 code review。
argument-hint: [base..head]
allowed-tools: Read, Write, Bash, Task
---

# /agentic:code-review

## 工作

委派 `code-review-preparer` Agent。详见该 Agent 工作流。

## 用法

- `/agentic:code-review` — 默认从当前分支与 base 分支的 merge-base 起算
- `/agentic:code-review main..HEAD`
- `/agentic:code-review abc123..def456`
