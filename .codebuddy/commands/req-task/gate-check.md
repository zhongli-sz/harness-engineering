---
description: 对单个 feature 跑 8 维度 review（不一定到 done 状态）。
argument-hint: <FT-id> [base..head]
allowed-tools: Read, Bash, Task
---

# /req-task:gate-check

委派 `code-review-preparer` Agent 跑 8 维度 review，**不**改 features.json 状态。

用途：

- 边写边查，提早发现问题
- 修复 review FAIL 后重跑
