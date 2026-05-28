---
description: 主动触发当前阶段的门禁自检（不一定推进阶段）。
argument-hint: [gate-id]
allowed-tools: Read, Write, Bash, Task
---

# /requirement:gate-check

## 调用

`/requirement:gate-check` 或 `/requirement:gate-check 3.3`

## 工作

1. 读 state.json 确定当前阶段
2. 推断对应门禁（或使用用户指定）
3. 委派对应 Agent / 脚本：

| Gate | Agent / Script |
|---|---|
| 2.2 | requirement-quality-reviewer |
| 3.3 | detail-design-quality-reviewer + traceability-gate-checker Skill |
| 4.2 | managing-requirement-lifecycle 内联校验 + traceability-gate-checker |
| 4.3 | scripts/check-three-repo-sync.sh |

4. 写入 `gates/{gate-id}-*.md`
5. **不自动推进阶段**（推进通过 /requirement:next）

## 用途

- 评审前先自检
- 修复门禁失败项后重新跑
- CI 钩子
