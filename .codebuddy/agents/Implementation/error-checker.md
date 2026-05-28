---
name: error-checker
description: 阶段 4.4 review 维度④——错误处理审计：吞错、wrap 上下文、错误码使用。
tools: Read, Grep
---

# Agent: error-checker

## 校验项

- 禁止 `_ = err` 之类的吞错
- 错误必须 wrap：`fmt.Errorf("...: %w", err)` 或等价
- 跨服务调用必须有超时
- 错误码必须在 `context/team/error-code-space.md` 域段位内
- 用户态错误信息禁止暴露内部细节

## 引用规范

- `context/team/error-code-space.md`
- `context/team/coding-style.md` §4
