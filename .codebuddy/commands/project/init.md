---
description: 把 Harness Engineering 框架接入一个新业务环境（创建团队/模块/服务初始化骨架）。
allowed-tools: Read, Write, Edit, Bash, Task
---

# /project:init

委派 `project-bootstrapper` Agent。

交互式：

- 询问团队名 / 业务仓 / IDL 仓 / workspace 路径 / 主要模块
- 写入 dependencies.yaml
- 跑 lint
- 输出 next-steps
