---
description: 加载一个业务域（module）下所有服务的上下文，生成跨服务技术总结。
argument-hint: <module-name>
allowed-tools: Read, Glob, Task
---

# /service:load-domain

## 工作

1. 从 `dependencies.yaml` 找 `modules.{module}` 下所有 services
2. 对每个 service 调用 `/agentic:load-service`
3. 合成域级总结：上下游图、共享依赖、IDL 文件清单、横切关注点

## 输出

```
=== Domain: campaign ===
services: [couponcenter]
upstream services依赖: [vipapi, usercenter]
IDL files: {idl-repo}/coupon.jce
critical experiences:
  - 分页接口必须有上限 (couponcenter)
```
