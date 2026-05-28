# context/team/ — 团队级规范（最稳定层）

> 所有项目必须遵循的横切规范。AI 在任何需求里都应该先读这里。

## 文件清单

| 文件 | 用途 | 更新频次 |
|---|---|---|
| [git-conventions.md](./git-conventions.md) | 分支命名、commit message、PR 规范 | 低 |
| [error-code-space.md](./error-code-space.md) | 错误码段位划分与申请流程 | 低 |
| [logging-conventions.md](./logging-conventions.md) | 日志级别、字段、脱敏规则 | 低 |
| [security-baseline.md](./security-baseline.md) | 安全基线（鉴权、密钥、入参校验） | 低 |
| [coding-style.md](./coding-style.md) | 通用编码风格（语言无关） | 低 |

## 读取顺序

1. 任何 AI 会话启动 → 必读 INDEX
2. 涉及 Git 操作 → 读 `git-conventions.md`
3. 涉及新错误码 → 读 `error-code-space.md`
4. 写日志 → 读 `logging-conventions.md`
5. 涉及鉴权/密钥/入参 → 读 `security-baseline.md`
6. 写代码前 → 读 `coding-style.md`

## 修改原则

本层是"最稳定层"，修改必须：

- 走 MR + review
- 至少 2 个 reviewer 同意
- 通知所有项目 owner
- 如果改动会导致历史代码不合规 → 标注 migration deadline
