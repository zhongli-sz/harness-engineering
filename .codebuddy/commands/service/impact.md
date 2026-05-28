---
description: 分析改动的"运行时影响面"（QPS 加权后的真实受影响请求量级）。
argument-hint: [base-branch]
allowed-tools: Read, Bash, Grep, Glob
---

# /service:impact

委派 `impact-analyzer` Skill：

1. 从 diff 抽出被改公共函数 / API endpoint
2. 同仓 + 跨服务调用方扫描
3. 用监控/调用链 QPS 加权
4. 输出"运行时影响面 + 建议灰度策略"

区别于 `/service:list`（拓扑视角）和 `service-dependency-analyzer`（静态依赖）：本命令看**运行时**真实影响。
