---
description: 跨会话恢复某个需求的完整工作上下文。
argument-hint: [requirement-id]
allowed-tools: Read, Bash, Task
---

# /req-task:restore

委派 `requirement-session-restorer` Skill。

与 `/requirement:continue` 的差别：

- `continue` 输出"摘要 + 下一步建议"，面向人
- `restore` 输出"完整 context bundle"，面向 AI 继续工作
