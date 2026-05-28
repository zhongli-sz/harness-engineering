---
description: 重新加载某个 feature 的完整上下文（不切换分支）。用于跨会话恢复或上下文太长被压缩后。
argument-hint: <FT-id>
allowed-tools: Read
---

# /req-task:context

输出该 feature 的：

- 上游 DEC + 该 DEC 关联的 REQ
- 设计文档中相关章节摘要
- service 的 architecture / experience 命中项
- 团队规范命中项
- 已写代码的 commit 列表（按 FT-id 反查）
