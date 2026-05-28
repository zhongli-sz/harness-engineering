# .service-matrix/

服务拓扑的**单一真相源**。

## 文件

- `dependencies.yaml` — 团队、模块、服务、依赖、IDL 关系
- 校验：`scripts/validate-service-matrix.js`

## 使用约定

1. **新增/删除服务**：直接改 `dependencies.yaml`，提交 MR
2. **路径不能硬编码**：必须用 `{business-repo}` / `{idl-repo}` 占位符
3. **依赖必须可解析**：`depends_on` 引用的服务必须在 `services:` 块中定义
4. **CI 校验**：每次推送都会跑校验脚本，破坏占位符或幽灵依赖会被拦住

## Active Team 切换

- 临时切换：`export HARNESS_TEAM=team-b`
- 仓库默认：改 `default_team`
- 个人偏好：在 `.harness/local.yaml` 设 `active_team: team-b`（gitignored）

## 例子：让 AI 读这个文件做影响面分析

> 用户问"折扣券新增字段会影响哪些服务？"

AI 应该：
1. 读 `services.couponcenter.depends_on`（上游：vipapi、usercenter）
2. 反向查找哪些服务依赖 couponcenter
3. 检查 couponcenter.idl_required，若为 true 提示同步 IDL 仓
4. 输出影响面树
