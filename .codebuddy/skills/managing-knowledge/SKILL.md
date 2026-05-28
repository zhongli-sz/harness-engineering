---
name: managing-knowledge
description: 知识管理总入口。负责 INDEX.md 维护、知识层级判断、知识检索路径优化。
allowed-tools: Read, Write, Edit, Glob, Grep
---

# Skill: managing-knowledge

## 职责

1. **INDEX.md 维护**：当 `context/` 下任一层新增文件时，自动建议更新对应 INDEX
2. **层级路由**：用户问知识相关问题时，按"团队→框架→项目→模块"顺序查找
3. **知识健康度检查**：定期扫描是否有"孤儿文件"（不在任何 INDEX 中）

## 检索协议（O(1) 命中）

```
question
  ↓
context/team/INDEX.md          ← 横切问题（Git/日志/安全/错误码）止步于此
  ↓ 不在团队级 ↓
context/harness-framework/INDEX.md  ← 流程/门禁/模板/追溯
  ↓ 不在框架级 ↓
context/project/{project}/INDEX.md  ← 项目级
  ↓ 不在项目级 ↓
context/project/{project}/{module}/INDEX.md  ← 模块/服务级
```

> 禁止"暴力 grep 全仓"。索引未命中要先怀疑 INDEX 缺失，而不是直接遍历。

## INDEX.md 健康度

- 每个 INDEX 必须包含本层所有文件
- 链接必须有效
- 表格条目按"更新频次"排序，最稳定的在前

## 协作 Skill

- `self-refinement` 在沉淀新文件后调用本 Skill 更新 INDEX
- `/knowledge:extract-experience` 命令委派本 Skill
