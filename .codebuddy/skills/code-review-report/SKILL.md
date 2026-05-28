---
name: code-review-report
description: 聚合 8 维度 review Agent 的产出，生成统一的 review 报告并写入 reviews/{ts}.md。
allowed-tools: Read, Write, Glob
---

# Skill: code-review-report

> 在阶段 4.4 编码循环里被 `code-review-preparer` Agent 调用，作为 8 维度并行 review 的"聚合层"。

## 输入

```
{
  "commit_range": "abc123..def456",
  "feature_ids": ["FT-001", "FT-002"],
  "review_results": [
    { "dim": "design",        "agent": "design-checker",      "verdict": "PASS", "findings": [] },
    { "dim": "complexity",    "agent": "complexity-checker",  "verdict": "WARN", "findings": [...] },
    { "dim": "concurrency",   "agent": "concurrency-checker", "verdict": "PASS", "findings": [] },
    { "dim": "error",         "agent": "error-checker",       "verdict": "PASS", "findings": [] },
    { "dim": "security",      "agent": "security-checker",    "verdict": "PASS", "findings": [] },
    { "dim": "contract",      "agent": "api-contract-consistency-validator", "verdict": "PASS", "findings": [] },
    { "dim": "traceability",  "agent": "traceability-consistency-checker",   "verdict": "PASS", "findings": [] },
    { "dim": "auxiliary",     "agent": "auxiliary-checker",   "verdict": "PASS", "findings": [] }
  ]
}
```

## 聚合规则

| 各维 verdict | 总结论 |
|---|---|
| 全 PASS | PASSED |
| 至少 1 个 FAIL | BLOCKED |
| 仅有 WARN | NEEDS_REWORK |

## 输出

写入 `requirements/{p}/{r}/reviews/{YYYY-MM-DD-HHMM}.md`，使用 `context/harness-framework/templates/code-review-report.md` 模板。

## 触发后续 self-refinement

若 findings 中出现"高频问题"（同类问题在过去 N 次 review 中出现 ≥ 3 次），自动建议触发 `self-refinement`，把问题沉淀为 `experience/*.md`。

## 不允许

- 不允许跳过任何一维（必须 8/8）
- 不允许把 WARN 升级为 PASS（除非 fast-track 且记录债务）
