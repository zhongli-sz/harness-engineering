# campaign — 营销活动域

## 服务

| 服务 | 路径 | 职责 |
|---|---|---|
| couponcenter | `{business-repo}/campaign/couponcenter` | 折扣券中心 |

## 关键架构

```
[ 营销前台 ] ──▶ [ couponcenter ] ──▶ [ vipapi ]（用户标签）
                       │
                       └──▶ [ MQ ]（异步发券任务）
```

## 经验库

| 日期 | 教训 | 来源 |
|---|---|---|
| 2026-05-28 | [分页接口必须有上限](./experience/2026-05-28-pagination-must-have-cap.md) | 历史故障复盘 |
| 2026-05-28 | [goroutine 必须有 recover](./experience/2026-05-28-goroutine-must-recover.md) | T12345 review 2 次命中 |

详见 [experience/](./experience/)

## SOP

详见 [sop/](./sop/)
