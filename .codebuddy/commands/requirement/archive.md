---
description: 阶段 5.3 归档当前需求。
allowed-tools: Read, Write, Edit, Glob, Bash, Task
---

# /requirement:archive

委派 `requirement-archive-manager` Skill：

1. 校验阶段 5.2 已完成
2. 写归档报告 `archive-report.md`
3. 在 `requirements/{project}/_archive/INDEX.md` 追加
4. 写 `ARCHIVED` marker 文件
5. （可选）通过 TAPD MCP 关闭对应单据

阻塞条件：

- 阶段 5.2 未完成（必须先沉淀经验）
- 存在未清债务（必须先 close）
