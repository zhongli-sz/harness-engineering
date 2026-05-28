# 追溯链规范

> 需求 ↔ 设计 ↔ 任务 ↔ 代码 必须**双向可达**。这是 3.3 设计门禁和 4.2 Dev 门禁的核心验证项。

## 1. 实体与 ID 约定

| 实体 | 路径 | ID 形式 |
|---|---|---|
| 需求条目 | `requirement.md` 章节 | `REQ-{seq}` 如 `REQ-001` |
| 设计决策 | `detail-design.md` 章节 | `DEC-{seq}` 如 `DEC-001` |
| 任务/功能点 | `tasks/features.json` | `FT-{seq}` 如 `FT-001` |
| 代码 commit | git | commit hash + message 含 `(FT-001)` |
| Review 报告 | `reviews/{ts}.md` | 关联 `FT-id` |

## 2. 关系矩阵

```
REQ-* ─┬──▶ DEC-*  ──▶ FT-* ──▶ commit ──▶ review
       │            ▲           ▲           ▲
       └────────────┴───────────┴───────────┘
                  反向追溯（找影响 / 找上游）
```

**强制约束**：

| from | to | 形式 | 校验时机 |
|---|---|---|---|
| REQ-* | DEC-* | 设计文档每条 DEC 必须显式声明 `traces_to: [REQ-001]` | 门禁 3.3 |
| DEC-* | FT-* | features.json 中每个 FT 必须 `traces_to: ["DEC-001"]` 或 `["REQ-001"]` | 门禁 4.2 |
| FT-* | commit | commit message 必须含 `(FT-001)` 标签 | 4.4 编码循环 |
| commit | review | review 报告头部声明 `covers: [FT-001]` | 阶段 4.4 |

## 3. features.json 模式

```json
{
  "version": 1,
  "features": [
    {
      "id": "FT-001",
      "title": "新增按用户标签发券能力",
      "traces_to": ["DEC-002", "REQ-003"],
      "acceptance": [
        "支持 3 种标签筛选规则",
        "单次发券 ≤ 10000 用户"
      ],
      "service": "couponcenter",
      "estimated_loc": 200,
      "status": "pending"
    }
  ]
}
```

**机读约束**：
- 每个 `feature.id` 全局唯一
- `traces_to` 至少 1 个，且引用必须能在设计/需求文档中找到
- `service` 必须存在于 `.service-matrix/dependencies.yaml`
- `acceptance` 至少 1 条

## 4. 反向追溯查询能力

由 `traceability-gate-checker` Skill 实现，支持：

- 给定 `REQ-001` → 列出所有 DEC / FT / commit / review
- 给定 commit hash → 反查 FT → DEC → REQ
- 检测断链：任一节点缺少上游或下游引用

## 5. 不允许的情况

- 写代码时无任何 FT-id 关联
- 设计文档存在 DEC 但 features.json 中无对应 FT
- features.json 中存在 FT 但 commit 找不到引用
- DEC 引用了不存在的 REQ
