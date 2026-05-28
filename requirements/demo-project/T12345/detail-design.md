# 详细设计 — 新增按用户标签发券能力

> 元数据
> - **需求 ID**: T12345
> - **关联概要设计**: outline-design.md
> - **作者**: koka
> - **当前阶段**: 3.2

## 1. 总览

落地概要设计 DEC-001 / DEC-002 / DEC-003，新增 1 张表、1 张子表、2 个 IDL 字段、1 个对外 API、1 个 worker。

## 2. 数据模型

### 2.1 表结构

```sql
CREATE TABLE coupon_grant_task (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  task_id VARCHAR(64) UNIQUE NOT NULL,
  tag_rule JSON NOT NULL,
  sku VARCHAR(64) NOT NULL,
  estimated_users INT,
  granted_users INT DEFAULT 0,
  failed_users INT DEFAULT 0,
  status TINYINT NOT NULL,            -- 0 pending, 1 running, 2 done, 3 aborted
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  KEY idx_status (status, created_at)
);

CREATE TABLE coupon_grant_dead_letter (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  task_id VARCHAR(64) NOT NULL,
  uid VARCHAR(64) NOT NULL,
  reason VARCHAR(256),
  created_at DATETIME NOT NULL,
  KEY idx_task (task_id)
);
```

### 2.2 索引设计

- `coupon_grant_task.task_id` 唯一索引（幂等）
- `coupon_grant_dead_letter.idx_task` 用于反查失败用户

### 2.3 数据迁移与 Rollback

- 上线：执行建表 DDL
- Rollback：保留两张表，仅关闭入口；不 DROP（便于事后查询）

## 3. IDL 变更

- **服务**: couponcenter
- **文件**: `{idl-repo}/coupon.jce`
- **新增字段**:
  - `string tag_rule_json`
  - `int estimated_users`
- **冻结状态**: 旧字段 `user_ids` **不删除**（兼容旧客户端）
- **版本号**: v1.3.0

## 4. 接口设计

### 4.1 新增 `POST /coupon/grantByTag`

```
Request:
{
  "task_id": "<client-generated, idempotent>",
  "tag_rule_json": "{ ... }",
  "sku": "VIP_30D",
  "estimated_users": 5000
}

Response:
{
  "code": 0,
  "data": { "task_id": "...", "status": "pending" }
}
```

错误码：

| code | 含义 |
|---|---|
| 4010001 | 标签规则非法 |
| 4010002 | 任务库满（限流） |
| 4010003 | 超出 1w 用户上限 |

## 5. 关键决策（DEC-*）

### DEC-001 — 同步 vs 异步发券

- **traces_to**: [REQ-002]
- **选择**: 异步
- **理由**: 单任务最多 1w 用户，同步 RT > 30s 不可接受

### DEC-002 — 标签查询路径

- **traces_to**: [REQ-003]
- **选择**: 调用 vipapi `/tag/v2`，禁止直读 DB
- **理由**: 直读绕过缓存层，且权限层不在 couponcenter

### DEC-003 — 失败用户处置

- **traces_to**: [REQ-005]
- **选择**: dead-letter 子表
- **理由**: 与主表解耦，查询性能好

### DEC-004 — 分页上限

- **traces_to**: [REQ-002]
- **选择**: 标签查询单批 ≤ 1000，任务级 ≤ 10000
- **依据**: `context/project/demo-project/campaign/experience/2026-05-28-pagination-must-have-cap.md`

### DEC-005 — 幂等

- **traces_to**: [REQ-004]
- **选择**: client 传 task_id 作为幂等 key + DB 唯一索引

### DEC-006 — 标签规则解析器

- **traces_to**: [REQ-001]
- **选择**: 后端注册的标签 + 组合 DSL（AND / OR / NOT 三种结构）
- **理由**: 允许运营组合已有标签，避免自定义 DSL 带来的安全 / 性能风险
- **实现**: 单独 `tag_rule_parser.go`，单测覆盖 ≥ 95%

## 6. 错误处理

详见 §4 错误码。每个错误必须 wrap 上下文。

## 7. 安全考量

- 鉴权：调用方需要 `coupon:grant` 权限（usercenter 颁发）
- 限流：单租户 10 QPS
- 防超发：DB `(uid, sku, date)` 唯一索引 + 幂等 token

## 8. 监控与告警

| 指标 | 阈值 | 告警 |
|---|---|---|
| `/coupon/grantByTag` P99 | > 1s | WARN |
| 任务积压（pending） | > 100 | ERROR |
| dead-letter 增量 | > 5%/分钟 | ERROR |

## 9. 性能与容量

- 预计峰值：100 QPS（API），50 QPS（worker 拉取）
- vipapi `/tag/v2` 额外 ~500 QPS

## 10. 测试计划

- 单测：tag_rule 解析器、批量切分、幂等校验
- 集成：与 vipapi 联调
- 压测：模拟 10 个并发任务，每任务 1w 用户

## 11. 灰度计划

| 阶段 | 范围 | 持续 | 回滚阈值 |
|---|---|---|---|
| α | 内部 5 活动 | 1d | 任一报错 |
| β | 1% 真实活动 | 3d | 错误率 > 0.5% |
| GA | 100% | — | — |

## 12. 评审记录

<!-- detail-design-quality-reviewer 自动追加 -->
