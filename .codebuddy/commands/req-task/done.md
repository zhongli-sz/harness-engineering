---
description: 标记 feature 完成。前置：必须有对应 commit（含 FT-id）且通过 8 维度 review。
argument-hint: <FT-id>
allowed-tools: Read, Write, Bash, Task
---

# /req-task:done

## 工作

1. 校验：features.json 中该 FT 存在
2. 校验：`git log --grep="(FT-id)"` 至少 1 个 commit
3. 委派 `code-review-preparer` Agent 跑 8 维度 review
4. 全 PASS → 更新 features.json 中该 FT 为 `done`
5. 若全部 features 都 done → 提示 `/requirement:next` 进入阶段 5
