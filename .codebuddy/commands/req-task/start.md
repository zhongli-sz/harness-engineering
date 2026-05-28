---
description: 开始一个 feature 任务，加载上下文并切换工作目录到对应服务。
argument-hint: <FT-id>
allowed-tools: Read, Write, Bash
---

# /req-task:start

## 工作

1. 读 features.json 找到该 feature
2. 解析 service → repo_path → 绝对路径
3. 验证当前在正确分支
4. 加载上下文：
   - 关联 DEC / REQ 文档
   - service 级 architecture.md 与 experience/*.md
   - 团队规范关键章节（按 feature 类型）
5. 标记 features.json 中该 FT 为 `in_progress`
6. 提示在哪个目录开始写代码
