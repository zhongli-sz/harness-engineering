---
description: 把某 topic 下多条 experience 提炼成 SOP（标准操作规程）。
argument-hint: <module> <topic>
allowed-tools: Read, Write, Edit, Glob, Task
---

# /knowledge:generate-sop

委派 `sop-generator` Agent：

1. 聚类 `context/project/{p}/{module}/experience/*.md` 中匹配 topic 的条目
2. 提炼步骤化 SOP
3. 每个步骤配反例
4. 写入 `context/project/{p}/{module}/sop/{topic}.md`
5. 更新 module INDEX
6. 为相关 Skill/Agent 追加触发提示

用例：

```
/knowledge:generate-sop campaign batch-job
```

前置：该 topic 下至少 3 条 experience。
