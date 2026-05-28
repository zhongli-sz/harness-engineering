---
description: 按 topic / module 加载相关经验，作为当前任务的"事先提醒"。
argument-hint: <topic-or-module>
allowed-tools: Read, Glob, Grep
---

# /agentic:load-experience

扫描 `context/project/{*}/{*}/experience/*.md`，匹配 topic / module，输出：

```
=== 找到 3 条相关教训 ===

[campaign] 分页接口必须有上限 (2026-05-28)
  → 适用场景：列表 API、批量发券
  → 修复模式：MaxPageSize 常量 + validatePageSize

[vip] goroutine 必须 recover (2026-03-10)
  → ...
```

用例：

- 接手 campaign 域任务前先跑 `/agentic:load-experience campaign`
- 写列表 API 前 `/agentic:load-experience pagination`
