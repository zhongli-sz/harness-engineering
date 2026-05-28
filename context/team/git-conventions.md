# Git 规范

## 1. 分支命名

```
feature/{devops-name}/{tapd-id}      # 三仓必须完全一致
hotfix/{devops-name}/{tapd-id}
release/{version}
```

> **三仓约束**：同一条 TAPD 单在 Harness 仓、业务仓、IDL 仓使用**完全相同的分支名**，由阶段 4.3 门禁校验。

## 2. Commit Message

格式：`[<type>][<service-or-module>] <subject>`

| type | 用途 |
|---|---|
| feat | 新功能 |
| fix | 修 bug |
| refactor | 重构（不改外部行为） |
| perf | 性能优化 |
| docs | 文档 |
| test | 测试 |
| chore | 构建/工具/依赖 |
| harness | 修改 Harness 规范 |

示例：

```
[feat][couponcenter] 新增按用户标签发券能力 (T12345)
[harness] 更新 main-process-numbering.md 增加 5.2 子阶段
```

**强制要求**：

- 关联 TAPD 单号末尾标 `(T12345)`
- 一个 commit 只做一件事
- 涉及 IDL 变更必须在 message 注明 `[idl]` 标签

## 3. PR / MR

- 标题与 commit subject 一致
- 描述里必须有"需求链接 → 设计链接 → 任务链接"三联追溯
- 触发 8 维度自动 review，结论附在 PR 评论里
- 至少 1 个 reviewer + 所有 review checker 通过才可合并
