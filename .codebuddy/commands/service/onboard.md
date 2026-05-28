---
description: 把一个新服务接入服务矩阵（零配置：自动探测、补全模板、提示填写）。
argument-hint: <service-name>
allowed-tools: Read, Write, Edit, Bash, Glob
---

# /service:onboard

## 工作

1. 询问用户：service 路径、所属 module、是否需要 IDL、上游/下游依赖
2. 追加到 `.service-matrix/dependencies.yaml`（services 块）
3. 创建 `context/project/{p}/{m}/{service}/INDEX.md` + 模板文件
4. 跑 `scripts/validate-service-matrix.js` 验证
5. 提示用户在 service 仓库里补全 architecture.md
