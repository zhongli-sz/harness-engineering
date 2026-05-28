---
description: 新建需求。创建标准目录骨架与初始 requirement.md。
argument-hint: <requirement-id-or-tapd-id> [title]
allowed-tools: Read, Write, Bash, Task
---

# /requirement:new

## 调用

`/requirement:new T12345 "新增按用户标签发券能力"`

## 工作

1. 委派给 `requirement-bootstrapper` Agent
2. Agent 完成后，调度回 `managing-requirement-lifecycle` 设当前阶段为 1.1
3. 输出下一步建议

## 期望输出

```
✓ 需求目录已创建：requirements/{project}/T12345/
✓ requirement.md 已从模板生成
✓ state.json 初始化（current_stage=1.1）

下一步：
  1. 编辑 requirement.md 补全背景/目标/非目标/验收标准/影响面
  2. 执行 /requirement:next 进入需求评审（阶段 2.2）
```
