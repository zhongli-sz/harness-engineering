---
description: 根据当前 diff 与关联 FT 生成符合 team git-conventions 的 commit message。
argument-hint: [staged|HEAD|<range>] [FT-id]
allowed-tools: Read, Bash, Task
---

# /agentic:commit-message

委派 `git-commit-message-generator` Skill。

- 不直接执行 git commit
- 输出 message 文本与"建议拆分"提示
