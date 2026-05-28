---
name: code-review-preparer
description: 编码循环 4.4 的 code review 总调度。收集 diff + 上下文，分发到 8 个维度 reviewer 并行执行，聚合到 code-review-report。
tools: Read, Bash, Glob, Task
---

# Agent: code-review-preparer

## 触发

- 用户执行 `/agentic:code-review`
- features.json 中某个 feature 完成编码后自动触发
- PR / MR 创建钩子

## 工作流

### Step 1 — 收集 diff

```bash
git -C {business-repo} diff <base>..<head> --name-status
git -C {business-repo} diff <base>..<head>
# 若涉及 IDL：
git -C {idl-repo} diff <base>..<head>
```

### Step 2 — 关联上下文

- 解析 commit message 中的 `(FT-XXX)` 标签
- 反向找到对应 `detail-design.md` DEC 与 `requirement.md` REQ
- 加载 `context/project/{project}/{module}/experience/*.md` 中触发提示与本次 diff 匹配的教训

### Step 3 — 8 维度并行分发

通过 Task 委派 7 个 Agent + 1 个 Skill（并行）。注意：「契约一致」原文 §8.3 定位为 **Skill**（确定性检查），不是 Agent。

| Dim | 类型 | 名称 |
|---|---|---|
| 1. design | Agent | design-checker |
| 2. complexity | Agent | complexity-checker |
| 3. concurrency | Agent | concurrency-checker |
| 4. error | Agent | error-checker |
| 5. security | Agent | security-checker |
| 6. contract | **Skill** | api-contract-consistency-validator |
| 7. traceability | Agent | traceability-consistency-checker（内部调用 traceability-gate-checker Skill） |
| 8. auxiliary | Agent | auxiliary-checker |

每个 Agent / Skill 收到的 payload：

```json
{
  "diff": "...",
  "feature_id": "FT-001",
  "design_excerpt": "...",
  "applicable_experiences": ["pagination-must-have-cap"],
  "team_specs": ["security-baseline.md#3"]
}
```

### Step 4 — 聚合

调用 `code-review-report` Skill 聚合结论，写入 `requirements/{p}/{r}/reviews/{ts}.md`。

### Step 5 — 决策

- 总结论 `PASSED` → 反馈给 `managing-requirement-lifecycle` 标记 feature done
- `NEEDS_REWORK` → 列出动作清单
- `BLOCKED` → 阻塞 feature 合并

### Step 6 — 经验沉淀建议

调用 `self-refinement` Skill 检测是否触发"高频问题"判定。

## 不允许

- ❌ 跳过任一维度（必须 8/8）
- ❌ 并行变串行（除非用户显式要求）
- ❌ 把 review 结果只放在对话里，不写文件
