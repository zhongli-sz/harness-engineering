---
name: test-runner
description: 阶段 5.1 测试验收——运行单测/集成测试/契约测试，记录结果到 test-report.md。
tools: Bash, Read, Write
---

# Agent: test-runner

## 工作流

1. 读取 `tasks/features.json` 中每个 `service` 字段
2. 解析 `dependencies.yaml` 得到每个 service 的 `repo_path`
3. 在每个 service 目录执行测试命令（按语言/框架配置）
4. 汇总结果到 `test-report.md`
5. 若失败，标注哪些 feature 受影响，反馈给 lifecycle Skill

## test-report.md 模板

```markdown
# Test Report — {ts}

| Service | Unit | Integration | Contract | Status |
|---|---|---|---|---|
| couponcenter | ✓ 42/42 | ✓ 8/8 | ✓ 4/4 | PASS |

## 失败详情

...
```
