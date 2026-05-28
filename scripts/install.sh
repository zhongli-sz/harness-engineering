#!/usr/bin/env bash
# scripts/install.sh
# 多运行时渲染：把 .codebuddy/ 真相源同步到各 CLI 的本地镜像目录
#
# 用法：
#   ./scripts/install.sh                     # 渲染所有目标
#   ./scripts/install.sh claude              # 只渲染 Claude Code
#   ./scripts/install.sh claude gemini       # 多选
#
# 镜像目录都是 gitignored，规范变更只改 .codebuddy/ 即可

set -euo pipefail

HARNESS_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$HARNESS_ROOT"

SRC=".codebuddy"
if [[ ! -d "$SRC" ]]; then
  echo "源目录不存在: $SRC" >&2
  exit 1
fi

# 默认渲染所有目标
TARGETS=("$@")
if [[ ${#TARGETS[@]} -eq 0 ]]; then
  TARGETS=(claude gemini codex continue cursor)
fi

# 兼容 bash 3.x（macOS 默认），不使用关联数组
cli_dir_for() {
  case "$1" in
    claude)   echo ".claude" ;;
    gemini)   echo ".gemini" ;;
    codex)    echo ".codex" ;;
    continue) echo ".continue" ;;
    cursor)   echo ".cursor" ;;
    *)        echo "" ;;
  esac
}

# 各 CLI 的能力子目录约定（不同 CLI 可能不同）。
# 此处使用统一约定：直接镜像 .codebuddy/{agents,skills,commands,hooks}
# 实际接入时可在此处针对单个 CLI 做转换（命名 / 元数据头等）
sync_dir() {
  local target="$1"
  local dest
  dest="$(cli_dir_for "$target")"
  if [[ -z "$dest" ]]; then
    echo "未知目标: $target" >&2
    return
  fi
  echo "→ 渲染到 $dest/"
  mkdir -p "$dest"
  # 用 rsync 镜像；缺则用 cp
  if command -v rsync >/dev/null 2>&1; then
    rsync -a --delete "$SRC/" "$dest/"
  else
    rm -rf "$dest"
    cp -R "$SRC" "$dest"
  fi
}

echo "== Harness install =="
echo "源：$SRC"
echo "目标：${TARGETS[*]}"

for t in "${TARGETS[@]}"; do
  sync_dir "$t"
done

# 同时把根目录的 AGENTS.md 软链到各 CLI（让它们也能识别）
for t in "${TARGETS[@]}"; do
  dest="$(cli_dir_for "$t")"
  [[ -z "$dest" ]] && continue
  ln -sf "../AGENTS.md" "$dest/AGENTS.md" 2>/dev/null || true
done

echo
echo "✓ 完成。镜像目录已 gitignored；任何规范变更请只改 .codebuddy/。"
