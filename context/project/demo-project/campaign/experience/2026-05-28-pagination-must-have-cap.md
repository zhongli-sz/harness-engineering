# 教训：分页接口必须有上限

- **日期**: 2026-05-28
- **来源**: 历史故障复盘 / Self-Refinement
- **影响范围**: 所有对外列表接口

## 现象

couponcenter 早期有一个 `/coupon/list` 接口，分页参数 `page_size` 无上限。
某次运营拉数据时传了 `page_size=100000`，下游 vipapi 被打挂，引发 P1 故障。

## 根因

- 接口未做参数白名单/上限校验
- 下游不知道上游会发起这种规模的请求

## 教训（机读）

> **对外列表接口 `page_size` 必须有硬上限（默认 100，最大 1000，且需要权限）。**

## 修复模式

```go
const (
    DefaultPageSize = 20
    MaxPageSize     = 100
)

func validatePageSize(req int) int {
    if req <= 0 {
        return DefaultPageSize
    }
    if req > MaxPageSize {
        return MaxPageSize
    }
    return req
}
```

## 关联规范

- `context/team/security-baseline.md` §3
- `context/team/coding-style.md` §4

## AI 触发提示

当 AI 在 campaign 域写列表接口时，必须主动应用此约束并提醒 review。
