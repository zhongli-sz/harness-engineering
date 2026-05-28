---
description: 恢复需求上下文。读取 state.json 并向用户摘要当前进度。
argument-hint: <requirement-id>
allowed-tools: Read, Task
---

# /requirement:continue

## 调用

`/requirement:continue T12345`

## 工作

1. 委派 `universal-context-collector` 加载上下文
2. 输出当前阶段、已通过门禁、待办债务、下一步建议

## 期望输出

```
当前需求：T12345 「新增按用户标签发券能力」
当前阶段：3.2 详细设计中
已通过门禁：2.2 ✓
待办债务：
  - DEBT-001：补充 C3.3.9 监控告警计划
分支：feature/koka/T12345（三仓已就位 ✓）

下一步：
  1. 完成 detail-design.md 中 DEC-005
  2. 执行 /requirement:next 触发设计评审（3.3）
```
