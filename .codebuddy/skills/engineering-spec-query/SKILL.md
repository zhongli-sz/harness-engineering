---
name: engineering-spec-query
description: 查询团队工程规范（错误码段位、日志字段、安全基线、Git 规范、编码风格）的事实型问答。
allowed-tools: Read, Grep, Glob
---

# Skill: engineering-spec-query

> 原文 §8.3 规范查询类。让 AI 不在团队规范上"自由发挥"。

## 支持查询

| 查询 | 数据源 |
|---|---|
| 某错误码属于哪个域？ | `context/team/error-code-space.md` |
| 我能否使用 XX 错误码？ | 错误码段位表 |
| 日志必须有哪些字段？ | `context/team/logging-conventions.md` |
| 某字段是否需要脱敏？ | logging-conventions §3 |
| Token 能否写到日志？ | security-baseline §1 |
| 分页上限是多少？ | security-baseline §3 |
| commit message 模板？ | git-conventions |

## 工作流

1. 解析问题意图 → 定位规范文件
2. 直接 grep + 抽取章节
3. 若问题超出规范覆盖范围 → 提示用户在团队级补充规范，触发 `self-refinement`

## 反模式

- ❌ "我觉得 XX 应该可以" → 必须 cite 规范文件 + 行号
- ❌ 给出与规范矛盾的答案
- ❌ 当规范不覆盖时编造（必须明确说"规范未定义，建议……"）
