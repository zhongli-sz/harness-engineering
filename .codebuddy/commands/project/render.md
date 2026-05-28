---
description: 渲染 .codebuddy/ 到各 CLI 镜像目录（.claude/.gemini/.codex/.continue/.cursor）。
argument-hint: [target...]
allowed-tools: Bash
---

# /project:render

```bash
bash scripts/install.sh "$@"
```

例：

- `/project:render` 渲染全部
- `/project:render claude` 只渲染 Claude Code
- `/project:render claude gemini` 多选
