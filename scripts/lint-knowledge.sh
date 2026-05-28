#!/usr/bin/env bash
# scripts/lint-knowledge.sh
# 占位符词典一致性 + 孤儿文件检查
#
# 占位符分两类：
#   1) 路径占位符（path-placeholder）—— 影响真实文件系统路径解析，严格管控
#   2) 文档速记（doc-shorthand）—— 仅出现在 markdown 示例与正文，宽松接受
#
# 路径占位符的真相源在 AGENTS.md §6，本脚本严格 enforce。

set -euo pipefail
HARNESS_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$HARNESS_ROOT"

# 路径占位符（强校验）—— 与 AGENTS.md §6 保持一致
PATH_PLACEHOLDERS=(
  '{business-repo}'
  '{business-repo-name}'
  '{idl-repo}'
  '{idl-repo-name}'
  '{project-name}'
  '{requirement-id}'
  '{module-name}'
  '{service-name}'
  '{devops-name}'
  '{tapd-id}'
)

# 文档速记（弱校验，只是登记一下；新增需 review）
DOC_SHORTHANDS=(
  '{owner}' '{ts}' '{requirement-title}' '{created-at}'
  '{ft-ids}' '{commit-range}' '{req-id}' '{req-title}' '{project}'
  '{module}' '{service}' '{p}' '{r}' '{m}' '{seq}'
  '{slug}' '{topic}' '{name}' '{date}' '{lang}' '{version}'
  '{gate-id}' '{gate-name}' '{agent-or-user}' '{specific-spec}'
  '{devops}' '{your-project}'
  '{type}' '{scope}' '{subject}'
  '{action}' '{archived_at}' '{created_at}' '{driver}'
  '{file}' '{intent}' '{repo}' '{total_days}'
)

FAIL=0

echo "== 占位符词典校验 =="

# 选用 grep 工具
if command -v rg >/dev/null 2>&1; then
  EXTRACT="rg -hoN --no-filename"
else
  EXTRACT="grep -rohE"
fi

# 提取所有 {xxx} 占位符的纯 token（不带文件路径）
ALL_PLACEHOLDERS=$($EXTRACT '\{[a-z][a-z0-9_-]*\}' context/ .codebuddy/ AGENTS.md 2>/dev/null | sort -u || true)

# 合并允许集合
ALLOWED=("${PATH_PLACEHOLDERS[@]}" "${DOC_SHORTHANDS[@]}")

UNKNOWN_COUNT=0
for p in $ALL_PLACEHOLDERS; do
  found=0
  for a in "${ALLOWED[@]}"; do
    [[ "$p" == "$a" ]] && { found=1; break; }
  done
  if [[ "$found" -eq 0 ]]; then
    echo "  [FAIL] 非法占位符（不在 AGENTS.md §6 路径词典也不在文档速记表）: $p"
    UNKNOWN_COUNT=$((UNKNOWN_COUNT + 1))
    FAIL=1
  fi
done

if [[ "$UNKNOWN_COUNT" -eq 0 ]]; then
  echo "  [ OK ] 所有占位符在允许集合内（路径占位符 ${#PATH_PLACEHOLDERS[@]} 个，文档速记 ${#DOC_SHORTHANDS[@]} 个）"
fi

echo
echo "== 孤儿文件检查（context/）=="
for dir in context/team context/harness-framework; do
  [[ -d "$dir" ]] || continue
  INDEX="$dir/INDEX.md"
  if [[ ! -f "$INDEX" ]]; then
    echo "  [FAIL] $dir 缺 INDEX.md"
    FAIL=1
    continue
  fi
  # 只扫描第一层 .md 文件，子目录的内容由各自 INDEX 管理
  while IFS= read -r f; do
    [[ "$f" == "$INDEX" ]] && continue
    basename=$(basename "$f")
    if ! grep -q "$basename" "$INDEX"; then
      echo "  [WARN] 孤儿文件: $f（未在 $INDEX 中索引）"
    fi
  done < <(find "$dir" -maxdepth 1 -type f -name '*.md')
done

exit "$FAIL"
