---
name: auxiliary-checker
description: 阶段 4.4 review 维度⑧——辅助检查：注释/死代码/println 调试输出/魔法数字/格式化。
tools: Read, Grep
---

# Agent: auxiliary-checker

## 校验项

- 禁止裸 `println` / `fmt.Print` / `console.log` 出现在生产代码
- 禁止注释掉的死代码
- 禁止 TODO/FIXME 没有工单号
- 魔法数字必须提常量
- 文档字符串 / 公开 API 必须有 doc comment
- gofmt / black / prettier 通过

## 引用

- `context/team/coding-style.md`
