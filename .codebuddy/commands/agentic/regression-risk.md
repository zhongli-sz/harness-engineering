---
description: 跑回归风险评估 + 影响面分析。
argument-hint: [base-branch]
allowed-tools: Read, Bash, Grep, Glob, Task
---

# /agentic:regression-risk

按当前分支相对 base 的 diff 跑：

1. `regression-risk-assessor` Skill — 算分级（低/中/高）
2. `impact-analyzer` Skill — 算运行时影响面
3. `idl-diff-analyzer` Skill —（如果 IDL 仓有变更）

输出一份合并报告，写入 `requirements/{p}/{r}/reviews/risk-{ts}.md`。

用例：

```
/agentic:regression-risk develop
```
