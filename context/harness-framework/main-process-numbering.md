# 主流程编号规范（Main Process Numbering）

> **本文件是 Harness Engineering 全流程的"唯一真相源"。**
> AGENTS.md、所有 Skill、所有 Agent、所有 Command 都引用本文件的阶段编号、门禁编号、产物路径。
> 任何流程变更必须先改本文件，再同步引用方。

---

## 1. 总览

```
┌──────────┐     ┌──────────┐     ┌──────────┐
│  阶段 1                  │     │  阶段 2  ⭐            │     │  阶段 3  ⭐         │
│  初始化                  │ ──▶ │  需求定义              │ ──▶ │   设计              │
│                          │     │                        │     │                     │
│ 1.1 创建需求目录骨架     │     │ 2.1 需求撰写           │     │ 3.1 技术预研        │
│                          │     │ 2.2 需求评审 ⭐        │     │ 3.2 概要+详细设计   │
│                          │     │                        │     │ 3.3 设计评审 ⭐+追溯│
└──────────┘     └──────────┘     └─────┬────┘
                                                                       │
                                                                       ▼
                                   ┌──────────┐     ┌──────────┐
                                   │  阶段 4  ⭐⭐         │     │  阶段 5             │
                                   │   开发               │ ──▶ │   交付              │
                                   │                      │     │                     │
                                   │ 4.1 任务拆分         │     │ 5.1 测试验收        │
                                   │ 4.2 Dev 入口 ⭐      │     │ 5.2 经验沉淀        │
                                   │ 4.3 服务仓库检查 ⭐  │     │ 5.3 收尾归档        │
                                   │ 4.4 编码循环         │     │                     │
                                   └──────────┘     └──────────┘
```

---

## 2. 阶段定义

### 阶段 1：初始化

| 子阶段 | ID | 动作 | 产物 |
|---|---|---|---|
| 创建需求骨架 | 1.1 | `/requirement:new` 创建目录与初始文件 | `requirements/{project}/{req-id}/` |

**进入条件**：用户发起 `/requirement:new` 或等价指令。
**完成条件**：目录骨架完整、`requirement.md` 已存在（即使为空模板）。

---

### 阶段 2：需求定义 ⭐

| 子阶段 | ID | 动作 | 产物 |
|---|---|---|---|
| 需求撰写 | 2.1 | 按模板补齐背景/目标/非目标/验收标准/影响面 | `requirement.md` |
| **需求评审门禁** | **2.2** ⭐ | `requirement-quality-reviewer` Agent 评审 | `gates/2.2-requirement-review.md` |

**门禁 2.2 阻塞条件**：
- 需求文档存在缺漏（背景/目标/非目标/验收标准 任一缺失）
- 影响面分析未做或与服务矩阵不一致
- 评审结论为 `BLOCKED` 或 `NEEDS_REWORK`

**门禁结论文件格式**：`gates/2.2-requirement-review.md`（见 §4）。

---

### 阶段 3：设计 ⭐

| 子阶段 | ID | 动作 | 产物 |
|---|---|---|---|
| 技术预研 | 3.1 | `tech-feasibility-assessor` 评估技术方案 | `tech-research.md`（可选） |
| 概要+详细设计 | 3.2 | 撰写设计文档，建立追溯关系 | `outline-design.md` + `detail-design.md` |
| **设计评审门禁** | **3.3** ⭐ | `detail-design-quality-reviewer` + `traceability-gate-checker` | `gates/3.3-design-review.md` |

**门禁 3.3 阻塞条件**：
- 设计未覆盖需求里的所有验收标准
- 追溯链不完整（需求条目 → 设计决策 缺断）
- 涉及数据迁移但无 rollback 方案
- 涉及 IDL 但未声明字段冻结状态
- 服务边界与 `.service-matrix/dependencies.yaml` 不一致

---

### 阶段 4：开发 ⭐⭐

| 子阶段 | ID | 动作 | 产物 |
|---|---|---|---|
| 任务拆分 | 4.1 | 把设计拆成 features.json | `tasks/features.json` |
| **Dev 进入门禁** | **4.2** ⭐ | 校验 `tasks/features.json` 合法性 | `gates/4.2-dev-entry.md` |
| **服务仓库检查门禁** | **4.3** ⭐ | 三仓分支一致 + 服务路径就位 + IDL 同步 | `gates/4.3-service-repo-check.md` |
| 编码循环 | 4.4 | 选择→上下文→编码→8 维度审查→提交 | 代码 diff + `reviews/*.md` |

**门禁 4.2 阻塞条件**：
- `tasks/features.json` 缺失或 JSON 不合法
- 任一 feature 缺少 `id` / `title` / `traces_to`（追溯到设计/需求） / `acceptance`

**门禁 4.3 阻塞条件**：
- Harness 仓 / `{business-repo}` / `{idl-repo}` 三个分支名不完全一致
- `services.*.repo_path` 解析后路径不存在
- 任一 `idl_required: true` 的服务涉及变更但 IDL 仓未就位

**编码循环 4.4 的 8 维度 review**：
1. 设计一致性 (`design-checker`)
2. 复杂度 (`complexity-checker`)
3. 并发安全 (`concurrency-checker`)
4. 错误处理 (`error-checker`)
5. 安全漏洞 (`security-checker`)
6. 契约一致 (`api-contract-consistency-validator`)
7. 追溯性 (`traceability-consistency-checker`)
8. 辅助检查 (`auxiliary-checker`)

由 `code-review-preparer` 收集 diff 后分发，`code-review-report` 聚合结论到 `reviews/{YYYY-MM-DD-HHmm}.md`。

---

### 阶段 5：交付

| 子阶段 | ID | 动作 | 产物 |
|---|---|---|---|
| 测试验收 | 5.1 | `test-runner` 运行测试，记录结果 | `test-report.md` |
| 经验沉淀 | 5.2 | 触发 `self-refinement`，写入 `context/project/.../experience/` | `experience/*.md` |
| 收尾归档 | 5.3 | 关闭 TAPD 单，更新 INDEX.md | 状态更新 |

---

## 3. 阶段进入/退出协议

**进入下一阶段**：用户触发 `/requirement:next`，由 `managing-requirement-lifecycle` Skill 检查当前阶段是否满足"完成条件"+ 门禁通过。

**当前阶段记录**：`requirements/{project}/{req-id}/state.json`，结构：

```json
{
  "current_stage": "3.2",
  "passed_gates": ["2.2"],
  "pending_debts": [],
  "last_updated": "2026-05-28T08:00:00Z"
}
```

**门禁可跳过吗？** 不可以。任何"绕过门禁"的动作必须显式记录为债务（debt），并在交付前清掉。

---

## 4. 门禁结论文件标准格式

所有门禁结论统一写入 `requirements/{project}/{req-id}/gates/{gate-id}-{slug}.md`，格式：

```markdown
# Gate {gate-id} {gate-name}

- **结论**: PASSED | NEEDS_REWORK | BLOCKED
- **审查时间**: YYYY-MM-DD HH:mm
- **审查者**: {agent-or-user}
- **覆盖条目**:
  - [x] 检查项 A
  - [ ] 检查项 B（未通过原因：…）

## 详细发现

…

## 建议动作

- [ ] action 1
- [ ] action 2

## 后续债务（若 PASSED 但有遗留）

- 无 / …
```

**机读约束**：第一行二级标题、`- **结论**:` 行必须严格匹配，CI / Skill 会 parse。

---

## 5. 阶段速查表（给 AI 用）

| 我在做… | 我属于阶段 | 我可以做的下一步 | 我不能做的事 |
|---|---|---|---|
| 用户刚说"我要做一个需求" | 1.1 | 创建目录骨架 | 不允许直接写代码 |
| 我在补需求文档 | 2.1 | 引导用户填模板字段 | 不允许进入设计 |
| 需求评审通过 | 2.2 ✓ | 进入 3.1 / 3.2 | 不允许直接进 4.1 |
| 设计评审通过 | 3.3 ✓ | 进入 4.1 拆任务 | 不允许直接开始编码 |
| Dev 门禁通过 | 4.2 ✓ | 进入 4.3 服务仓库检查 | 不允许跳过 4.3 |
| 服务仓库检查通过 | 4.3 ✓ | 进入 4.4 编码循环 | 不允许在错误分支上写代码 |
| 编码 + 8 维 review 通过 | 4.4 ✓ | 进入 5.1 测试 | 不允许跳过 review |
| 测试通过 | 5.1 ✓ | 进入 5.2 沉淀经验 | 不允许跳过 self-refinement |

---

## 6. 版本与变更

- v0.1.0 - 初版骨架（M1 里程碑）
- 任何变更必须：
  1. 先改本文件
  2. 更新引用本文件的 Skill / Agent / Command
  3. 跑 `scripts/lint-knowledge.sh` 验证占位符词典一致性
  4. 提交 MR 并通过 review
