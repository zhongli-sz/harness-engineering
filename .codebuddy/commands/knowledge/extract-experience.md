---
description: 主动扫 reviews / notes / commits 中的高频问题，提议沉淀为 experience。
allowed-tools: Read, Glob, Grep, Task
---

# /knowledge:extract-experience

委派 `experience-extractor` Agent：

1. 信号收集：reviews / notes / commits / issues
2. 相似度聚类
3. 频次判定（≥2 才提议沉淀）
4. 草稿生成 → 用户确认
5. 确认后由 `knowledge-curator` Agent 落地 + 更新 INDEX

频次规则：

- 1 次：标 candidate，不沉淀
- ≥ 2 次：触发沉淀
- ≥ 5 次：建议升级到 framework 级，并加严对应 reviewer 规则
