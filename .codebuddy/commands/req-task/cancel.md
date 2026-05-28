---
description: 取消某个 feature 任务。需要给出原因。
argument-hint: <FT-id> <reason>
allowed-tools: Read, Write, Edit, Task
---

# /req-task:cancel

委派 `feature-lifecycle-manager` Skill 把指定 feature 状态置为 `cancelled`，并把原因写入 features.json `state_history`。

- 已经 done 的 feature 不允许 cancel（应该走撤销 commit 流程）
- cancel 后该 FT 不再参与门禁追溯校验，但会保留在 features.json 中作为审计记录
