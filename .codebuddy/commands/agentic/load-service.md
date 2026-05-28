---
description: 加载某个服务的完整上下文（架构、API、经验、依赖）并生成技术总结。
argument-hint: <service-name>
allowed-tools: Read, Glob
---

# /agentic:load-service

读取并摘要：

- `.service-matrix/dependencies.yaml` 中该服务的 entry
- `context/project/{p}/{m}/{service}/architecture.md`
- `context/project/{p}/{m}/experience/*.md` 中与该服务相关的教训
- 该服务的 IDL 文件路径（若 `idl_required: true`）

输出一份 ≤ 300 字的技术速查卡。
