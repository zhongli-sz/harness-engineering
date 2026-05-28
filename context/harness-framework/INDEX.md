# context/harness-framework/ — 框架工程级规范

> 定义 Harness Engineering 自身的流程、门禁、模板、追溯规则。所有需求研发都受这一层约束。

## 顶层文件

| 文件 | 用途 | 真相源等级 |
|---|---|---|
| [main-process-numbering.md](./main-process-numbering.md) | ⭐ 五阶段 + 四门禁主流程 | **真相源** |
| [traceability-spec.md](./traceability-spec.md) | 追溯链规范（REQ→DEC→FT→commit→review） | 规范 |

## 四道门禁（gates/）

| 文件 | 阶段 | 执行者 |
|---|---|---|
| [gates/2.2-requirement-review.md](./gates/2.2-requirement-review.md) | 2.2 需求评审 | `requirement-quality-reviewer` Agent |
| [gates/3.3-design-review.md](./gates/3.3-design-review.md) | 3.3 设计评审 | `detail-design-quality-reviewer` Agent + `traceability-gate-checker` Skill |
| [gates/4.2-dev-entry.md](./gates/4.2-dev-entry.md) | 4.2 Dev 入口 | `managing-requirement-lifecycle` Skill |
| [gates/4.3-service-repo-check.md](./gates/4.3-service-repo-check.md) | 4.3 服务仓库检查 | `scripts/check-three-repo-sync.sh` |

## 文档模板（templates/）

| 文件 | 用途 |
|---|---|
| [templates/requirement.md](./templates/requirement.md) | 需求文档模板 |
| [templates/outline-design.md](./templates/outline-design.md) | 概要设计模板 |
| [templates/detail-design.md](./templates/detail-design.md) | 详细设计模板 |
| [templates/tasks-features.json.tmpl](./templates/tasks-features.json.tmpl) | features.json 模板 |
| [templates/code-review-report.md](./templates/code-review-report.md) | 8 维度 review 报告模板 |
| [templates/state.schema.json](./templates/state.schema.json) | state.json 的 JSON Schema |

## 阅读顺序

1. 任何 AI / 新人首次进入仓 → 先读 `main-process-numbering.md`
2. 写需求/设计 → 读对应 templates
3. 触发门禁 → 读 `gates/{gate-id}-*.md`
4. 涉及追溯 → 读 `traceability-spec.md`
5. 涉及 state.json 编辑 → 读 `templates/state.schema.json`
