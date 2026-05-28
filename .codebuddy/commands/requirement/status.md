---
description: 显示当前需求的完整状态（state.json 美化展示 + 阶段进度条 + 债务列表）。
argument-hint: [requirement-id]
allowed-tools: Read
---

# /requirement:status

读 state.json + INDEX.md，输出：

```
需求：T12345 「新增按用户标签发券能力」
负责人：koka  分支：feature/koka/T12345

阶段进度：
  [✓] 1.1 初始化
  [✓] 2.1 需求撰写
  [✓] 2.2 需求评审 ⭐ PASSED
  [✓] 3.1 技术预研
  [✓] 3.2 详细设计
  [✓] 3.3 设计评审 ⭐ PASSED
  [✓] 4.1 任务拆分
  [✓] 4.2 Dev 入口 ⭐ PASSED
  [✓] 4.3 服务仓库检查 ⭐ PASSED
  [▶] 4.4 编码循环 ← 当前 (2/4 features done)
  [ ] 5.1 测试验收
  [ ] 5.2 经验沉淀
  [ ] 5.3 收尾

待办债务：无
最后更新：2026-05-28 11:00
```
