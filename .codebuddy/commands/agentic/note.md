---
description: 在当前需求目录下记录一条会话/决策笔记。
argument-hint: <note-content>
allowed-tools: Read, Write
---

# /agentic:note

把传入的内容追加到 `requirements/{p}/{r}/notes/{YYYY-MM-DD}.md`。

用于记录：会话决策、临时讨论、暂时无法定级的信息。
后续 self-refinement 可能把其中的模式性内容提升为正式 experience。
