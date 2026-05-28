# Harness Engineering 实施方案

> 基于知乎文章《QQ音乐Harness Engineering实践》落地，目标：在你的本地仓库里搭建一套**可运行、可扩展、可迁移**的 L5 工程治理层。

---

## 0. 一句话目标

把 AI 协作从"对话式编码"升级为"可控、可审计、可复用的工程过程"——通过把流程、知识、服务拓扑、契约、经验全部**显式化为版本化文件**，让 Claude Code / Cursor / Gemini CLI / Codex CLI / Continue 等任意 AI 执行层都能在统一的"挽具"里高效协作。

---

## 1. 方案总体架构

```
┌────────────────────────────────────────────┐
│                  Harness Engineering 仓（脑）                                  │
│                                                                                │
│   AGENTS.md ……………………… 全局协作硬规则 + 占位符词典                        │
│                                                                                │
│   context/                  .codebuddy/                  requirements/         │
│   ├─ team/                  ├─ agents/    (24)           └─ {project}/         │
│   ├─ harness-framework/     ├─ skills/    (34)              └─ {req-id}/       │
│   └─ project/{name}/        ├─ commands/  (35)                                 │
│                             └─ hooks/                                          │
│                                                                                │
│   .service-matrix/                          scripts/                           │
│   └─ dependencies.yaml ── 单一真相源        ├─ install.sh                      │
│                                              ├─ validate-service-matrix.js     │
│                                              └─ render-runtimes.sh             │
└────────────────────────────────────────────┘
                           │ scripts/install.sh 渲染
       ┌──────────────┬────┴───┬──────────────┐
       ▼              ▼        ▼              ▼
   .claude/      .gemini/   .codex/      .continue/   ← gitignored 镜像
```

**关键设计原则**：
1. **Knowledge as Code**：所有规范/知识/状态都是 markdown 或 yaml，可 diff、可 review、可 rollback
2. **单一真相源**：流程在 `main-process-numbering.md`，拓扑在 `dependencies.yaml`，占位符在 `AGENTS.md`
3. **执行层解耦**：`.codebuddy/` 是真相源，通过 `install.sh` 渲染到各 CLI 镜像目录
4. **渐进式披露**：三层知识结构 + INDEX.md，让 AI 按"团队→项目→模块→服务"O(1) 命中

---

## 2. 物理目录结构（最终形态）

```
harness-engineering/
├── AGENTS.md                                # 全局协作规范（所有运行时入口）
├── README.md                                # 快速上手
├── PLAN.md                                  # 本文档
│
├── context/                                 # 知识体系（三层）
│   ├── team/                                # ① 团队级（最稳定）
│   │   ├── INDEX.md
│   │   ├── git-conventions.md
│   │   ├── error-code-space.md
│   │   ├── logging-conventions.md
│   │   ├── security-baseline.md
│   │   └── coding-style.md
│   │
│   ├── harness-framework/                   # ② 框架工程级
│   │   ├── INDEX.md
│   │   ├── main-process-numbering.md       # ⭐ 流程真相源
│   │   ├── gates/
│   │   │   ├── 2.2-requirement-review.md
│   │   │   ├── 3.3-design-review.md
│   │   │   ├── 4.2-dev-entry.md
│   │   │   └── 4.3-service-repo-check.md
│   │   ├── templates/
│   │   │   ├── requirement.md
│   │   │   ├── outline-design.md
│   │   │   ├── detail-design.md
│   │   │   ├── tasks-features.json.tmpl
│   │   │   └── code-review-report.md
│   │   └── traceability-spec.md
│   │
│   └── project/                             # ③ 服务级（高频演进）
│       └── {project-name}/
│           ├── INDEX.md
│           └── {module-name}/
│               ├── INDEX.md
│               ├── architecture.md
│               ├── sop/
│               └── experience/             # Self-Refinement 沉淀
│
├── .codebuddy/                              # 能力原子（真相源）
│   ├── agents/                              # 24 个专家角色
│   │   ├── Init/
│   │   ├── RequirementManagement/
│   │   ├── Startup/                         # 阶段 1
│   │   ├── Definition/                      # 阶段 2
│   │   ├── TechResearch/                    # 阶段 3.1
│   │   ├── OutlineDesign/                   # 阶段 3.2
│   │   ├── DetailDesign/                    # 阶段 3.2
│   │   ├── Implementation/                  # 阶段 4.4（含 8 维度 review）
│   │   ├── Acceptance/                      # 阶段 5
│   │   └── KnowledgeMaintenance/
│   │
│   ├── skills/                              # 34 个可复用工作流
│   │   ├── managing-requirement-lifecycle/SKILL.md
│   │   ├── self-refinement/SKILL.md
│   │   ├── traceability-gate-checker/SKILL.md
│   │   ├── service-dependency-analyzer/SKILL.md
│   │   ├── code-review-report/SKILL.md
│   │   ├── managing-knowledge/SKILL.md
│   │   └── …
│   │
│   ├── commands/                            # 35 个标准化入口
│   │   ├── requirement/
│   │   │   ├── new.md
│   │   │   ├── continue.md
│   │   │   ├── next.md
│   │   │   └── gate-check.md
│   │   ├── req-task/
│   │   ├── agentic/
│   │   ├── service/
│   │   └── knowledge/
│   │
│   └── hooks/                               # 可选：事件钩子
│
├── requirements/                            # 需求生命周期产物
│   └── {project}/
│       └── {req-id}/
│           ├── requirement.md
│           ├── outline-design.md
│           ├── detail-design.md
│           ├── tasks/features.json
│           ├── gates/                        # 门禁结论
│           ├── reviews/                      # 8 维度 review 报告
│           └── notes/
│
├── .service-matrix/
│   ├── dependencies.yaml                    # ⭐ 服务拓扑真相源
│   └── README.md
│
├── .harness/                                # 本地配置（gitignored 部分）
│   └── local.yaml                           # 可选：本地 active team 覆盖
│
└── scripts/
    ├── install.sh                           # 多运行时渲染
    ├── validate-service-matrix.js
    ├── render-runtimes.sh
    └── lint-knowledge.sh                    # 占位符词典校验
```

---

## 3. 实施路线图（4 个里程碑 / 渐进交付）

### M1 — 骨架与真相源（可立即使用）
- 目录结构、`AGENTS.md`、`PLAN.md`、`README.md`
- `context/harness-framework/main-process-numbering.md`（流程真相源）
- `context/team/INDEX.md` + Git/错误码/日志/安全 4 个基线
- `.service-matrix/dependencies.yaml` + 校验脚本
- **交付物**：可被任意 AI CLI 读取的"工程宪法"

### M2 — 流程闭环最小子集（demo 跑通）
- 4 道门禁的 markdown 规范
- 需求/设计/任务模板
- 核心 Skill：`managing-requirement-lifecycle`、`self-refinement`、`traceability-gate-checker`
- 核心 Agent：`requirement-quality-reviewer`、`detail-design-quality-reviewer`、`code-review-preparer`
- Command：`/requirement:new`、`/requirement:next`、`/requirement:gate-check`
- **交付物**：一个 demo 需求可走完五阶段四门禁

### M3 — 完整能力矩阵 ✅ 完成
- ✅ 24 个 Agent（含 8 维度 code review 并行体系 + 编码主球员 feature-implementer + 发布协调 release-coordinator + 经验提取/SOP 生成/状态跟踪 3 个补强）
- ✅ 34 个 Skill（七大类全量对齐：需求生命周期 5 / 文档撰写 6 / 代码审查 6 / 服务治理 5 / 知识沉淀 3 / 工程工具 4 / 规范查询 5）
- ✅ 41 个 Command（超过原文 35，覆盖所有新增能力的入口）
- ✅ 三仓联动校验脚本（`scripts/check-three-repo-sync.sh`）
- **交付物**：与文章描述完全对齐的完整能力集

### M4 — 多运行时渲染 + 自演进
- `scripts/install.sh` 渲染 `.claude/`、`.gemini/`、`.codex/`、`.continue/`
- Self-Refinement 完整闭环（含 experience 沉淀脚本）
- `context/project/` 示例项目知识
- 文档站点（可选）
- **交付物**：可投产、可迁移、可演进的完整框架

---

## 4. 核心组件设计要点

### 4.1 五阶段 + 四门禁

| 阶段 | 名称 | 门禁 | 关键产物 |
|---|---|---|---|
| 1 | 初始化 | — | 需求目录骨架 |
| 2 | 需求定义 | ⭐ 2.2 需求评审 | `requirement.md` |
| 3 | 设计 | ⭐ 3.3 设计评审 | `outline-design.md` + `detail-design.md` |
| 4 | 开发 | ⭐ 4.2 Dev 入口 + ⭐ 4.3 服务仓库检查 | `tasks/features.json` + 代码 diff |
| 5 | 交付 | — | 测试报告 + 经验沉淀 |

**门禁口径**：全部收拢到 `context/harness-framework/main-process-numbering.md`，AGENTS.md / Skill / Command 引用同一份。

### 4.2 三层知识体系

| 层级 | 路径 | 更新频次 | 谁负责 |
|---|---|---|---|
| 团队级 | `context/team/` | 低 | 团队架构组 |
| 框架工程级 | `context/harness-framework/` | 中 | Harness 维护者 |
| 服务级 | `context/project/{p}/{m}/` | 高 | 模块 owner + AI 自动沉淀 |

每层入口都是 `INDEX.md`，提供 O(1) 检索路径。

### 4.3 三仓联动

```
TAPD 单 T12345
   ├─ Harness 仓: feature/{devops-name}/T12345
   ├─ 业务仓:     feature/{devops-name}/T12345
   └─ IDL 仓:     feature/{devops-name}/T12345  （涉及 IDL 时）
```

由阶段 4.3 门禁 `service-repo-check` 强制校验。

### 4.4 Skill / Agent / Command 三件套

| 类型 | 文件位置 | 数量 | 调用方式 |
|---|---|---|---|
| Skill | `.codebuddy/skills/{name}/SKILL.md` | 34 | 主对话按需 load 或被 Agent 调用 |
| Agent | `.codebuddy/agents/{stage}/{name}.md` | 24 | Task 委派或命令触发 |
| Command | `.codebuddy/commands/{group}/{verb}.md` | 35 | 用户 `/group:verb` 触发 |

**关键 Skill 优先级**：
1. `managing-requirement-lifecycle` — 中央调度
2. `self-refinement` — 错误→经验沉淀
3. `traceability-gate-checker` — 追溯链校验
4. `service-dependency-analyzer` — 影响面分析
5. `code-review-report` — 多维 review 汇聚

**关键 Agent 优先级**：
1. `requirement-quality-reviewer`（门禁 2.2）
2. `detail-design-quality-reviewer`（门禁 3.3）
3. `code-review-preparer` + 8 维 reviewer（阶段 4.4）

### 4.5 服务矩阵 `.service-matrix/dependencies.yaml`

```yaml
workspace: ".."
business_repo: "{business-repo-name}"
idl_repo: "{idl-repo-name}"
default_team: "team-a"

teams:
  team-a:
    business_repo: "team_a_proj"
    idl_repo: "team_a_idl"

modules:
  vip:
    team: team-a
    name: 会员核心域

services:
  vipapi:
    module: vip
    repo_path: "{business-repo}/vipapi"
    idl_required: true
    depends_on: [usercenter, paycore]
```

**校验规则**（`validate-service-matrix.js`）：
- 占位符可解析
- `depends_on` 引用的服务必须存在
- `idl_required: true` 的服务必须能找到 IDL 路径
- Active Team 解析顺序：`$HARNESS_TEAM` > `.harness/local.yaml` > `default_team`

### 4.6 Self-Refinement 闭环

```
用户纠正 → AI 判断是否模式性 → 提议沉淀层级 → 用户确认
        → 生成 experience/*.md → 下次同类场景主动引用
```

物理实现：
- `.codebuddy/skills/self-refinement/SKILL.md` 定义触发条件与流程
- `AGENTS.md` 认知模式第 5 条强制：遇到新教训主动提议更新
- 沉淀文件命名约定：`experience/{YYYY-MM-DD}-{slug}.md`

### 4.7 多运行时渲染

`scripts/install.sh` 的工作：
1. 读 `.codebuddy/` 真相源
2. 按各 CLI 的目录约定渲染到本地镜像：
   - `.claude/` ← Claude Code
   - `.gemini/` ← Gemini CLI
   - `.codex/` ← Codex CLI
   - `.continue/` ← Continue
3. 镜像目录 gitignored，规范改动只改 `.codebuddy/` 一处

---

## 5. 关键设计决策与权衡

| 决策点 | 选择 | 理由 / 权衡 |
|---|---|---|
| **运行时定位** | 复用 Claude Code/Cursor/Gemini/Codex/Continue | 站在巨人肩膀，只做 L5 治理层；执行能力交给社区 |
| **规范载体** | Markdown + YAML，全部入仓 | 可 review、可 diff、可 rollback；放弃数据库/中心服务 |
| **流程口径** | 单一真相源 `main-process-numbering.md` | 避免多处定义漂移；改一处全仓生效 |
| **占位符体系** | `{business-repo}`/`{idl-repo}`/`{project-name}` 等 | 跨机器/跨账号无缝迁移；硬编码绝对路径不允许 |
| **三仓分支** | 同名约束 `feature/{devops}/T{tapd-id}` | 跨仓追溯靠分支名锚定；4.3 门禁校验 |
| **知识层级** | 三层 + INDEX.md | 渐进式披露，避免一次性塞满 context |
| **Self-Refinement** | 必须用户确认才沉淀 | 防止噪声写入；保留人类判断权 |
| **Hooks** | 可选，不强依赖 | 不同 CLI 钩子能力差异大，规范层保持可移植 |

---

## 6. 实施时间预估（按里程碑）

| 里程碑 | 状态 | 可见交付 |
|---|---|---|
| M1 骨架与真相源 | ✅ 完成 | AGENTS.md / main-process-numbering.md / dependencies.yaml 三大真相源 |
| M2 流程闭环最小子集 | ✅ 完成 | demo 需求跑通五阶段四门禁；19 Agents / 18 Skills / 34 Commands |
| M2.5 第二轮 review | ✅ 完成 | 修正误分类 / 补齐缺失原子 / 增强校验 / CI 工作流 / Self-Refinement 闭环 |
| M3 完整能力矩阵 | ✅ 完成（本次） | 补齐到 **24 Agents / 34 Skills / 41 Commands**，与原文 §8 全量对齐 |
| M4 进阶 | 增量 | 文档站、更多 IDE 适配、Skill marketplace |

## 6.1 第二轮 review 已修复的不完美

| 问题 | 修复 |
|---|---|
| `api-contract-consistency-validator` 误分类为 Agent | 已移到 `.codebuddy/skills/`，与原文 §8.3 对齐 |
| 缺 5 个原文 §8.2 提及的 Agent | 已补齐 project-bootstrapper / repo-ops-runner / requirement-input-normalizer / tech-feasibility-assessor / outline-design-quality-reviewer |
| 缺 11 个原文 §8.3 提及的 Skill | 已补齐 feature-lifecycle-manager / requirement-session-restorer / 三份文档撰写器 / load-service/load-domain / git-commit-message-generator / engineering-spec-query / docs/context-index-updater |
| validate-service-matrix.js 未支持多团队 | 已增强：Active Team 三级解析 / team 级 business_repo/idl_repo 覆盖 / idl_required 服务必须可解析 IDL 仓 |
| Active Team 三级解析未脚本化 | 新增 `scripts/active-team.sh`，所有跨仓脚本通过 `source` 使用 |
| lint/install 命令不统一 | 新增 `Makefile`（`make help/lint/render/verify/clean`）+ `.github/workflows/harness-lint.yml` |
| AGENTS.md 缺 fast_track / prototype / debt 机制 | 新增 §9 "元数据机制"显式化 |
| AGENTS.md 缺文件层职责边界 | 新增 §2.1 边界表 |
| INDEX.md 不全（gates/templates/ 子节漏） | 已补齐 |
| 缺 state.json JSON Schema | 新增 `context/harness-framework/templates/state.schema.json` |
| Slash Command 数量偏少（16/35） | 已补到 34 个，含 list/status/fast-track/cancel/debt-list/restore/init/render 等 |
| Self-Refinement 闭环只有规则，无演示 | demo 需求里完整跑了一次：review FAIL → 沉淀 experience → 升级 concurrency-checker → 更新 INDEX |

## 6.2 M3 本次新增清单（5 Agent + 16 Skill + 9 Command）

**新增 Agent（5）—— 填补"实干者"与"协调者"空位**

| Agent | 阶段 | 一句话职责 |
|---|---|---|
| `Implementation/feature-implementer` | 4.4 | 实际写代码的主球员（接 FT → 微拆 → 测试 → commit → 委派 review） |
| `Acceptance/release-coordinator` | 5.x | 灰度发布协调与放量决策依据组织（不替你按按钮） |
| `RequirementManagement/requirement-status-tracker` | 全程 | 跨需求仪表盘，识别卡住/超期/异常 |
| `KnowledgeMaintenance/experience-extractor` | 5.2 / 4.4 | 主动扫 review/notes/commits 提取候选经验 |
| `KnowledgeMaintenance/sop-generator` | 5.2 | 多条 experience → 一份步骤化 SOP（含反例） |

**新增 Skill（16）—— 按原文 §8.3 七大类补齐**

| 类别 | 新增 Skill |
|---|---|
| 需求生命周期 +2 | `requirement-archive-manager`、`requirement-debt-tracker` |
| 文档撰写 +3 | `tech-research-doc-writer`、`release-note-doc-writer`、`test-plan-doc-writer` |
| 代码审查 +3 | `merge-conflict-resolver`、`regression-risk-assessor`、`release-readiness-checker` |
| 服务治理 +2 | `idl-diff-analyzer`、`impact-analyzer`（运行时影响） |
| 知识沉淀 +1 | `experience-search`（按 topic / trigger 检索） |
| 工程工具 +3 | `dev-ocs`、`devops-cli`、`gongfeng`（均为适配器型，按 `.harness/local.yaml` 对接团队后端） |
| 规范查询 +2 | `spec-evolution-tracker`、`naming-validator` |

**新增 Command（9）**

`/agentic:implement` · `/agentic:regression-risk` · `/requirement:archive` · `/requirement:release-readiness` · `/knowledge:extract-experience` · `/knowledge:generate-sop` · `/knowledge:search-experience` · `/service:impact` · `/req-task:debt-resolve`

---

## 7. 待你确认的几个关键点

为了让方案与你的实际场景对齐，请确认以下选项（如果暂时不定，按"默认"推进）：

1. **业务域命名**：默认占位符 `{project-name}` 用 `demo-project`，业务仓用 `demo-business-repo`，IDL 仓用 `demo-idl-repo`。如果你有具体团队/服务，告诉我，我会替换。
2. **首选执行层运行时**：默认渲染目标包含 `.claude/`、`.gemini/`、`.codex/`、`.continue/`、`.cursor/`。如有侧重，我会先优化其中一个。
3. **demo 需求场景**：默认编一个"会员折扣券"跨服务需求来演示五阶段四门禁。如果你想用真实业务，给我一句话描述。
4. **代码示例语言**：文章里隐含 Go（QQ 音乐栈）。如果你的栈是别的（Python/TS/Java），告诉我，影响的是 `context/team/coding-style.md` 与 review checker 示例。
5. **是否要 hooks**：默认先不实现，因为各 CLI 钩子能力差异大。如果你用 Claude Code 比较多，我可以加 Claude Code 风格的 hooks。

---

## 8. 立即可看到的交付

在你回复确认前，我会先按"默认值"完成 M1（骨架与真相源），让你能立刻看到框架雏形。这部分都是占位符化的通用规范，后续替换成本很低。

