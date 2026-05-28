---
description: 自动更新 context/ 各层 INDEX.md，让所有文件都被索引（消除孤儿文件）。
argument-hint: [--dry-run]
allowed-tools: Read, Write, Edit, Glob, Task
---

# /knowledge:index-update

委派 `context-index-updater` Skill。

`--dry-run` 仅打印将要做的修改，不写入。

用途：

- 团队批量新增 experience 后一键更新所有相关 INDEX
- CI 检测到孤儿文件后自动修复
