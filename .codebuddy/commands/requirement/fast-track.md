---
description: 把当前需求标记为紧急通道（fast_track）。不豁免门禁，但允许先放后补。
argument-hint: <reason>
allowed-tools: Read, Write, Edit
---

# /requirement:fast-track

把 state.json `fast_track` 设为 true，记录原因到 `notes/fast-track-{ts}.md`。

> ⚠️ 触发后 7 天内必须清空所有 `pending_debts`，否则 CI 阻塞下一次需求。

## 用法

```
/requirement:fast-track "线上故障 P0：发券超发，必须 2 小时内修复"
```

## 副作用

- state.json `fast_track: true`
- 新建 `notes/fast-track-{ts}.md` 含 reason + 时间戳
- 任何后续门禁结论文件都标记 `fast_track: true`
- CR 必须有至少 1 个 SRE / 架构 owner 同意
