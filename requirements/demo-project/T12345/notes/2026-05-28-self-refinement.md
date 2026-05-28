# Self-Refinement 触发记录 — 2026-05-28

## 触发

`code-review-report` Skill 检测到 FT-003 review 中"goroutine 漏 recover"是**第 2 次**命中（前次在 vip 域的某个 worker 也被发现）。
按 `self-refinement` Skill 的"高频问题阈值（≥2 次）"规则自动触发。

## 用户决策

- [x] 沉淀到服务级：`context/project/demo-project/campaign/experience/2026-05-28-goroutine-must-recover.md`
- [x] 同时升级 `concurrency-checker` Agent 的规则严格度（WARN→FAIL）
- [x] 触发 `context-index-updater` Skill 更新 campaign/INDEX.md

## 产物

- `experience/2026-05-28-goroutine-must-recover.md` 已写入
- campaign/INDEX.md 已更新
- `concurrency-checker.md` 规则已升级

## 闭环验证

下一次同类 review 时，AI 必须：

1. 引用本 experience
2. 主动建议使用 `safeGo` 模板
3. 在 commit message 中追加追溯到本教训
