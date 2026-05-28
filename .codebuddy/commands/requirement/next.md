---
description: 进入下一阶段。检查当前阶段完成条件，触发对应门禁。
argument-hint: [requirement-id]
allowed-tools: Read, Write, Task
---

# /requirement:next

## 调用

`/requirement:next` 或 `/requirement:next T12345`

> 如果当前会话已绑定一个需求（state.json 存在），参数可省。

## 工作

1. 加载 state.json
2. 按 `main-process-numbering.md` §5 阶段进入决策表判断下一步
3. 触发对应门禁 Agent（若存在）
4. 根据门禁结论更新 state.json

## 不允许

- 跳过门禁
- 在当前阶段未达成"完成条件"时强行进入下一阶段
- 修改 state.json 中已通过的 gates
