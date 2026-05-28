---
description: 按 topic / keyword / 模块组合搜索 experience。
argument-hint: <query> [module] [--match-trigger]
allowed-tools: Read, Glob, Grep
---

# /knowledge:search-experience

委派 `experience-search` Skill 在 `context/project/*/*/experience/*.md` 中搜索：

- 标题匹配
- "教训（机读）"匹配
- "AI 触发提示"匹配（`--match-trigger` 模式权重最高）

按分数 top-K 输出。

用例：

```
/knowledge:search-experience "goroutine recover"
/knowledge:search-experience pagination campaign
/knowledge:search-experience "go func(" --match-trigger
```
