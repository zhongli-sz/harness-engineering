---
description: 阶段 5 上线前的就绪检查（多维聚合）。
allowed-tools: Read, Bash, Glob, Task
---

# /requirement:release-readiness

委派 `release-readiness-checker` Skill 跑全套检查：

- features 全 done？
- reviews 总结论 PASSED？
- regression risk 分级？
- traceability T1~T5 全 PASS？
- 监控告警接入完成？
- rollback 已 dry-run？

输出 `READY / NOT_READY` 决断 + 阻塞项 + 警告项清单。
