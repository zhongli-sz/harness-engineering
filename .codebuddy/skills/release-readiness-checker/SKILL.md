---
name: release-readiness-checker
description: 阶段 5.1 测试验收前的"上线就绪自检"——聚合 8 维 review、回归风险、债务、配置就位等多个信号。
allowed-tools: Read, Bash, Glob, Task
---

# Skill: release-readiness-checker

> 原文 §8.3 代码审查类的"汇聚版"。在按下"上线"按钮前的最后一道软门禁。

## 检查清单

```
[ ] 所有 features.status = done
[ ] 所有 reviews 总结论 = PASSED
[ ] regression-risk-assessor 分数 < 6（或已显式接受高风险）
[ ] traceability-gate-checker T1~T5 全 PASS
[ ] api-contract-consistency-validator 无 FAIL
[ ] pending_debts 无超期项 / 无 P0
[ ] 监控告警接入完成（detail-design.md §8 所有指标都能拉到）
[ ] rollback 步骤已 dry-run（涉及数据迁移）
[ ] 关键 stakeholder 已 ack（DBA / SRE / 安全）
```

## 输出

```markdown
# Release Readiness — T12345

- **结论**: READY | NOT_READY
- **时间**: ...

| 项 | 状态 | 备注 |
| ... | ... | ... |

## 阻塞项

- ...

## 警告项

- ...
```

## 协作

- 被 `release-coordinator` Agent 在每个灰度阶段进入前调用
- 被 `requirement-status-tracker` Agent 在跨需求扫描时调用作"健康度信号"
