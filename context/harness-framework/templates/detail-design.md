# 详细设计 — {requirement-title}

> 元数据
> - **需求 ID**: {requirement-id}
> - **关联概要设计**: outline-design.md
> - **作者**: {owner}
> - **当前阶段**: 3.2

## 1. 总览

<!-- 一段话引出本文档结构 -->

## 2. 数据模型

### 2.1 表结构 / 文档结构

```sql
CREATE TABLE coupon_grant_task (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  tag_rule VARCHAR(512),
  status TINYINT,
  created_at DATETIME
);
```

### 2.2 索引设计

### 2.3 数据迁移（涉及时填写，含 rollback）

## 3. IDL 变更（涉及时填写）

- **服务**: couponcenter
- **文件**: `{idl-repo}/coupon.jce`
- **新增字段**: `string tag_rule`
- **冻结状态**: 旧字段 `user_ids` 不删除（兼容）
- **版本号**: v1.3.0

## 4. 接口设计

### 4.1 新增接口

```
POST /coupon/grantByTag
Request: { tag_rule: string, sku: string, batch_size: int }
Response: { task_id: string, estimated_users: int }
```

### 4.2 修改接口

## 5. 关键决策（DEC-*）

> 每条 DEC 必须显式声明 `traces_to: [REQ-*]`。

### DEC-001 — 同步 vs 异步发券

- **traces_to**: [REQ-002, REQ-003]
- **选择**: 异步
- **理由**: 单次最大 1w 用户，同步 RT > 5s 不可接受
- **替代方案**: 同步（已否决）

### DEC-002 — 标签查询路径

- **traces_to**: [REQ-003]
- **选择**: 复用 vipapi `/tag/v2`
- **理由**: 直读 DB 会绕过缓存与权限层

## 6. 错误处理

| 错误码 | 含义 | 是否可重试 |
|---|---|---|
| 4010001 | 标签规则非法 | 否 |
| 4010002 | 任务库满 | 是（指数退避） |

## 7. 安全考量

- 鉴权：调用方必须有 `coupon:grant` 权限
- 限流：单租户 10 QPS
- 防超发：DB 唯一索引 `(uid, sku, date)`

## 8. 监控与告警

| 指标 | 阈值 | 告警 |
|---|---|---|
| API P99 | > 500ms | WARN |
| 任务积压 | > 1000 | ERROR |

## 9. 性能与容量

- 预计峰值：1000 QPS（写）
- DB 增量：~50w 行/天

## 10. 测试计划

- 单元测试：标签规则解析器
- 集成测试：与 vipapi 联调
- 压测：模拟 1w 用户标签发券

## 11. 灰度计划

| 阶段 | 范围 | 持续 | 回滚阈值 |
|---|---|---|---|
| α | 10 内部用户 | 1d | 任一报错 |
| β | 1% 真实用户 | 3d | 错误率 > 0.5% |
| GA | 100% | — | — |

## 12. 评审记录

<!-- detail-design-quality-reviewer Agent 自动追加 -->
