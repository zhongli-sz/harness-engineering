# Harness Engineering

[![CI](https://github.com/zhongli-sz/harness-engineering/actions/workflows/harness-lint.yml/badge.svg)](https://github.com/zhongli-sz/harness-engineering/actions/workflows/harness-lint.yml)

> 团队拥有的 L5 工程治理层 —— 让 AI 协作从「聊天式」升级为「工程化」。
>
> 基于知乎文章《QQ音乐Harness Engineering实践》落地的开源参考实现。

---

## 这是什么？

一个**装在你的工作区里的工程框架**，把以下能力显式化为可版本化文件：

- ✅ 五阶段流程（初始化 → 需求 → 设计 → 开发 → 交付）
- ✅ 四道强制门禁（需求评审 / 设计评审 / Dev 入口 / 服务仓库检查）
- ✅ 三层知识体系（团队级 / 框架工程级 / 服务级）
- ✅ 服务矩阵（依赖、IDL、跨团队拓扑的单一真相源）
- ✅ 三仓联动（Harness / 业务 / IDL 分支强约束）
- ✅ Skill / Agent / Command 三件套（**24 Agent · 34 Skill · 41 Command**，与原文 §8 全量对齐）
- ✅ Self-Refinement（错误→团队资产）
- ✅ 多运行时适配（Claude Code / Cursor / Gemini / Codex / Continue）

---

## 30 秒速览

```
┌─────────────────────────────────────────────┐
│           Harness Engineering 仓（脑）                                    │
│                                                                           │
│   AGENTS.md   ← 全局硬规则 + 占位符词典                                   │
│                                                                           │
│   context/                .codebuddy/             requirements/           │
│   ├─ team/                ├─ agents/              └─ {project}/           │
│   ├─ harness-framework/   ├─ skills/                 └─ {req-id}/         │
│   └─ project/             ├─ commands/                                    │
│                           └─ hooks/                                       │
│                                                                           │
│   .service-matrix/dependencies.yaml  ← 服务拓扑单一真相源                  │
└─────────────────────────────────────────────┘
                │ scripts/install.sh 渲染
  ┌──────┬──────┼──────┬──────┐
  ▼      ▼      ▼      ▼      ▼
.claude  .gemini  .codex  .continue  .cursor   ← gitignored 镜像
```

---

## 快速上手（5 分钟）

```bash
# 1. 安装依赖
make install

# 2. 全套验证（lint + render）
make verify

# 3. 单独跑：
make lint              # 服务矩阵 + 占位符 lint
make render            # 渲染所有 CLI 镜像
make render-claude     # 仅渲染 Claude Code
make active-team       # 查看当前 Active Team

# 4. 切换团队（多团队场景）
HARNESS_TEAM=partner-team make active-team

# 5. 在 AI CLI 里直接开始：
#    /requirement:new T12345 "新增按用户标签发券能力"
```

> 想看完整 demo？查看 `requirements/demo-project/T12345/` 已经跑通的五阶段四门禁产物 + 一次 Self-Refinement 闭环（review 发现 → 写入 experience → 升级 concurrency-checker）。

## 能力清单

| 类型 | 数量 | 位置 / 分布 |
|---|---|---|
| Agent | **24** | `.codebuddy/agents/` （Init 2 · RequirementManagement 2 · Startup 1 · Definition 2 · TechResearch 1 · OutlineDesign 1 · DetailDesign 1 · Implementation 9 · Acceptance 2 · KnowledgeMaintenance 3） |
| Skill | **34** | `.codebuddy/skills/` （需求生命周期 5 · 文档撰写 6 · 代码审查 6 · 服务治理 5 · 知识沉淀 3 · 工程工具 4 · 规范查询 5） |
| Command | **41** | `.codebuddy/commands/` （requirement 9 · req-task 9 · agentic 9 · service 6 · knowledge 6 · project 2） |
| Gate | 4 道 | `context/harness-framework/gates/` |
| Template | 6 个 | `context/harness-framework/templates/`（含 state.schema.json） |
| 自动化脚本 | 6 个 | `scripts/` （validate-service-matrix / lint-knowledge / install / check-three-repo-sync / active-team / yaml-get） |

---

## 文件地图

| 路径 | 作用 | 真相源等级 |
|---|---|---|
| `AGENTS.md` | 全局协作规范、硬规则、占位符词典 | **真相源** |
| `PLAN.md` | 实施方案与里程碑（先读这个） | 设计 |
| `context/team/` | 团队级规范（Git/错误码/日志/安全/编码） | 规范 |
| `context/harness-framework/main-process-numbering.md` | 五阶段四门禁主流程 | **真相源** |
| `context/harness-framework/gates/` | 四道门禁的检查清单 | 规范 |
| `context/harness-framework/templates/` | 需求/设计/任务/review 模板 | 模板 |
| `context/project/` | 项目级私有知识（架构、SOP、experience） | 知识 |
| `.codebuddy/agents/` | 24 个专家 Agent | 能力 |
| `.codebuddy/skills/` | 可复用 Skill | 能力 |
| `.codebuddy/commands/` | Slash Command 入口 | 能力 |
| `.service-matrix/dependencies.yaml` | 服务拓扑 | **真相源** |
| `requirements/` | 需求生命周期产物 | 状态 |
| `scripts/` | 校验、渲染、门禁脚本 | 工具 |

---

## 五阶段四门禁

```
阶段1 初始化 → 阶段2 需求定义 ⭐2.2 → 阶段3 设计 ⭐3.3 → 阶段4 开发 ⭐4.2 ⭐4.3 → 阶段5 交付
```

| 门禁 | 实现 | 阻塞条件 |
|---|---|---|
| 2.2 需求评审 | `requirement-quality-reviewer` Agent | 需求字段缺漏 / 影响面与服务矩阵不一致 |
| 3.3 设计评审 | `detail-design-quality-reviewer` Agent + 追溯校验 | 追溯链断 / IDL 不兼容 / 缺 rollback |
| 4.2 Dev 入口 | features.json 合法性 | JSON 不合法 / FT 缺追溯 |
| 4.3 服务仓库 | `scripts/check-three-repo-sync.sh` | 三仓分支不一致 / 路径不存在 |

详见 [`context/harness-framework/main-process-numbering.md`](./context/harness-framework/main-process-numbering.md)。

---

## 与 Claude Code / Cursor / Gemini 的关系

**Harness 不是替代品，是上层治理协议。**

| 类型 | 代表 | 角色 |
|---|---|---|
| 执行层 | Claude Code / Cursor / Gemini CLI / Codex CLI / Continue | 读代码、改代码、跑测试、修 bug |
| 治理层（**本仓**） | Harness Engineering | 流程、门禁、知识、拓扑、经验沉淀 |

`scripts/install.sh` 把 `.codebuddy/` 里的真相源渲染到各 CLI 的本地镜像目录（gitignored），改规范只改一处。

---

## 关键设计决策

| 决策 | 选择 |
|---|---|
| 规范载体 | Markdown + YAML，全部入仓（Knowledge as Code） |
| 流程口径 | 单一真相源 `main-process-numbering.md` |
| 路径表达 | 占位符词典（`{business-repo}` 等），禁止硬编码绝对路径 |
| 三仓分支 | 同名约束 `feature/{devops-name}/{tapd-id}` |
| 知识检索 | 三层 + INDEX.md，O(1) 命中 |
| 多运行时 | `.codebuddy/` 真相源 → install.sh 渲染镜像 |

---

## 下一步

1. **替换占位符**：在 `.service-matrix/dependencies.yaml` 里把 demo-* 改成你的真实服务/团队，或调用 `/project:init` 引导式接入
2. **加自己的经验**：在 `context/project/{your-project}/{module}/experience/` 沉淀踩坑教训（也可让 Self-Refinement 自动触发）
3. **接入 CI**：`.github/workflows/harness-lint.yml` 已包含示例，根据团队 CI 平台改造
4. **多团队场景**：在 `dependencies.yaml` 加 `teams:` 块，按需切换 `HARNESS_TEAM=...`
5. **接入团队私有工具**：`dev-ocs` / `devops-cli` / `gongfeng` 都是**适配器型 Skill**，按 `.harness/local.yaml` 配置接入团队后端
6. **激活 release-coordinator**：在 detail-design.md §11 写灰度计划后，可调度 `release-coordinator` Agent 协调放量

---

## 许可

参考实现，自由使用与改造。
