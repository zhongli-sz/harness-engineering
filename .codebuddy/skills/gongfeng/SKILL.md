---
name: gongfeng
description: 内部 CI/Code Review 平台适配器（原 QQ 音乐"工蜂"）——通用化为"代码托管平台" PR/MR/CI 操作适配器。
allowed-tools: Read, Bash, WebFetch
---

# Skill: gongfeng

> 原文 §8.3 工程工具类。原文中 `gongfeng` 指代腾讯内部 git 平台；本仓通用化为"代码托管平台适配器"（GitHub / GitLab / 工蜂 / Gitee 等）。

## 高层接口

| 命令 | 用途 |
|---|---|
| `mr:create` | 创建 MR/PR，自动填充模板（关联 FT / 引用设计） |
| `mr:status <id>` | 查 MR 当前状态（CI / review / merge） |
| `mr:comment <id> <text>` | 在 MR 上留评论 |
| `mr:approve <id>` | 标记 approve（必须当前用户有权限） |
| `ci:status <ref>` | 查 CI 流水线状态 |
| `ci:trigger <pipeline>` | 触发流水线（限定白名单） |

## MR 描述模板（自动注入）

```markdown
## 关联

- 需求：[T12345 标题](path/to/requirement.md)
- 设计：[detail-design.md](path/to/detail-design.md)
- Features：FT-001, FT-002

## 影响面

couponcenter（IDL 变更）+ vipapi（仅依赖）

## Review 自检

- [x] 8 维度 review 全 PASS（reviews/2026-05-28-1100.md）
- [x] regression-risk-assessor 分数：3（中风险）
- [x] traceability T1~T5 全 PASS

## Rollback

详见 detail-design.md §11 Rollback 计划
```

## 适配配置

`.harness/local.yaml`：

```yaml
gongfeng:
  platform: github | gitlab | tencent-gongfeng
  endpoint: https://...
  auth_token_env: GIT_PLATFORM_TOKEN
```

## 反模式

- ❌ MR 描述空白（必须用模板填）
- ❌ 跳过 8 维度 review 就提 MR
- ❌ 自动 approve / merge（除非用户显式指令 + 二次确认）
