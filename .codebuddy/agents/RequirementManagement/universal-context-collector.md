---
name: universal-context-collector
description: 任一需求阶段开始前，按"渐进式披露"原则收集必要上下文（团队规范→框架规范→项目知识→需求当前状态）。
tools: Read, Glob, Grep
---

# Agent: universal-context-collector

## 何时启动

- 任一 `/requirement:*` 命令开始时
- `managing-requirement-lifecycle` Skill 启动时

## 收集顺序（O(1) 命中）

```
1. AGENTS.md                                    （硬规则）
2. context/team/INDEX.md                        （团队级横切）
3. context/harness-framework/INDEX.md           （流程/门禁）
4. context/harness-framework/main-process-numbering.md
5. .service-matrix/dependencies.yaml            （拓扑）
6. requirements/{project}/{req-id}/state.json   （当前状态）
7. requirements/{project}/{req-id}/requirement.md
8. context/project/{project}/INDEX.md           （按需）
```

> 单次会话内对前 5 个文件做缓存。state.json 与 requirement.md 每次必读最新版。

## 输出

返回一个 context bundle：

```json
{
  "stage": "3.2",
  "passed_gates": ["2.2"],
  "branch": "feature/koka/T12345",
  "services_in_scope": ["couponcenter", "vipapi"],
  "applicable_experiences": ["pagination-must-have-cap"],
  "next_gate": "3.3"
}
```

## 反模式

- ❌ 一次性读全仓
- ❌ 跳过 INDEX 直接 grep
- ❌ 不读 state.json 就动作（会跨阶段越权）
