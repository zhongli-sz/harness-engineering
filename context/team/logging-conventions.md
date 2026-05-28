# 日志规范

## 1. 级别

| 级别 | 使用场景 |
|---|---|
| DEBUG | 仅本地/灰度环境开启，开发调试用 |
| INFO | 关键业务节点（请求进入、依赖调用、关键决策分支） |
| WARN | 可恢复异常（如降级触发、限流命中） |
| ERROR | 不可恢复或需要人介入的错误 |
| FATAL | 进程级致命错误，伴随退出 |

> **禁止**：用 ERROR 输出非错误信息；用 INFO 输出高频琐碎日志（用 DEBUG）。

## 2. 必备字段（结构化）

每条日志必须包含：

| 字段 | 类型 | 说明 |
|---|---|---|
| `ts` | RFC3339 | 时间戳 |
| `level` | string | INFO/WARN/ERROR/... |
| `service` | string | 服务名（如 `vipapi`） |
| `trace_id` | string | 链路 ID（贯穿调用） |
| `span_id` | string | 当前 span |
| `msg` | string | 短文本，禁止变长 |
| `uid` | string | 业务用户 ID（脱敏） |
| `extra` | object | 自定义字段 |

## 3. 脱敏规则

下列字段在日志中**必须脱敏**：

- 手机号：`138****1234`
- 身份证：保留前 6 + 后 4
- 邮箱：本地名首尾保留各 1 位，其余 `*`
- 密码 / 密钥 / Token / Session：**完全不允许**出现
- 支付订单金额：分级（< 100 / 100~1000 / 1000~10000 / >10000）

## 4. 高频限流

单条日志在 1 秒内同一 msg + 同一 service + 同一 level 超过 100 次 → 降级为聚合输出（每秒 1 条 + 计数）。

## 5. 实际编码示例（Go / 通用）

```go
log.Info("vip purchase",
    "trace_id", ctx.Value("trace_id"),
    "uid", maskUID(uid),
    "sku", sku,
    "amount_band", amountBand(amount),
)
```

**禁止**：`log.Info(fmt.Sprintf("user %d bought %s for %d", uid, sku, amount))`
原因：非结构化、未脱敏、不可检索。
