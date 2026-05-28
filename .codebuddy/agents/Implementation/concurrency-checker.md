---
name: concurrency-checker
description: 阶段 4.4 review 维度③——并发安全审计：goroutine recover、锁粒度、context 传递、IO 不入临界区。
tools: Read, Grep
---

# Agent: concurrency-checker

## 校验项

| 项 | 检查 |
|---|---|
| goroutine recover | 新增 `go func` 必须有 `defer recover` |
| context 传递 | 跨 RPC 调用必须 `WithTimeout` 或 `WithDeadline` |
| 锁与 IO | 锁的临界区禁止 RPC/DB 调用 |
| 共享状态 | map 并发读写必须 sync.Map 或 mutex 保护 |
| channel 关闭 | 不允许由消费者 close channel |

## 反模式片段（grep 触发）

- `go func()` 后 N 行内无 `defer` 出现 → **FAIL**（2026-05-28 由 WARN 升级，来源：[campaign/experience/2026-05-28-goroutine-must-recover.md](../../../context/project/demo-project/campaign/experience/2026-05-28-goroutine-must-recover.md)）
- `mutex.Lock()` 后 N 行内出现 `.Call(` / `db.Query(` → FAIL

## 建议的修复模板

参考 `experience/2026-05-28-goroutine-must-recover.md` 中的 `safeGo` 模板。当发现裸 `go func()` 时，AI 应主动建议替换为 `safeGo`。
