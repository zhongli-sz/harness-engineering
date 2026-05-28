# 教训：goroutine 必须有 recover

- **日期**: 2026-05-28
- **来源**: T12345 FT-003 code review 发现（2 次同类问题命中 self-refinement 阈值）
- **影响范围**: 所有跨服务的 worker / dispatcher / 并发批处理代码
- **关联门禁**: 阶段 4.4 维度③ concurrency-checker

## 现象

couponcenter `internal/worker/dispatcher.go` 在分批分发发券任务时，goroutine 没有 recover：

```go
for _, batch := range batches {
    go func(b []string) {
        grantToUsers(ctx, b)   // panic → 整个 worker 进程退出
    }(batch)
}
```

一旦下游 vipapi 返回意外结构导致解析 panic，整个发券 worker 就被杀掉，
其他任务一同失败。该 worker 的 SLA 影响面是营销活动域所有发券任务。

## 根因

- 团队习惯写"短小 goroutine"时常忘记 recover
- code review 在多个需求里反复发现同类问题，但未沉淀
- concurrency-checker 虽然有规则，但提醒未跟着 PR 进入开发者视野

## 教训（机读）

> **所有跨服务/跨任务/跨请求的 goroutine 必须 `defer recover`，并把 panic 信息打到 ERROR 日志（含 trace_id 与 batch 信息）。**

## 修复模式

通用模板（Go）：

```go
func safeGo(name string, fn func()) {
    go func() {
        defer func() {
            if r := recover(); r != nil {
                buf := make([]byte, 4096)
                n := runtime.Stack(buf, false)
                log.Error("goroutine panic recovered",
                    "name", name,
                    "panic", r,
                    "stack", string(buf[:n]))
            }
        }()
        fn()
    }()
}

// 调用方
for _, batch := range batches {
    b := batch
    safeGo("dispatch-grant", func() { grantToUsers(ctx, b) })
}
```

## 关联规范

- `context/team/coding-style.md` §5（并发）
- `context/team/logging-conventions.md` §1（ERROR 级别使用）
- `.codebuddy/agents/Implementation/concurrency-checker.md`

## AI 触发提示

当 AI 在以下场景写代码时，必须主动应用本教训：

- 出现 `go func(` 关键字
- 涉及批处理 / 异步任务 / fan-out
- 在 campaign / vip 域写 worker 或 dispatcher

## 影响的工具更新

- [x] concurrency-checker Agent 已在 §"反模式片段"补充：`go func()` 后 N 行内无 `defer` → FAIL（原为 WARN，本次升级）
- [x] git-commit-message-generator Skill 在 type=fix 时，自动给"加 recover"类 commit 加 (FT) 追溯提示
