---
name: security-checker
description: 阶段 4.4 review 维度⑤——安全审计：鉴权、密钥、入参、SQL、反序列化。
tools: Read, Grep
---

# Agent: security-checker

## 校验项

引用 `context/team/security-baseline.md` 全部条目。重点高危：

| 高危 | 触发 |
|---|---|
| 硬编码密钥 | `password\s*=\s*"`、`token\s*=\s*"`、`secret\s*=\s*"` |
| 字符串拼 SQL | `db.Query(fmt.Sprintf(` / `db.Query("..." +` |
| 无上限分页 | 接口入参缺失 max page_size 校验 |
| Token 进日志 | `log.*token` / `log.*password` |
| 反射执行外部输入 | `reflect.Method(name)` / `eval(` |

## 自动触发 self-refinement 的高频问题

- 分页无上限 → 已有 experience：`campaign/experience/2026-05-28-pagination-must-have-cap.md`
- review 中再次出现 → 必须引用此教训
