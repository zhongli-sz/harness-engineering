#!/usr/bin/env bash
# scripts/active-team.sh
# 解析当前 Active Team，并把 WORKSPACE / BUSINESS / IDL 导出为环境变量。
#
# 三级解析顺序（前者优先）：
#   1. $HARNESS_TEAM  环境变量
#   2. .harness/local.yaml 的 active_team 字段
#   3. .service-matrix/dependencies.yaml 的 default_team
#
# 用法（source 之后即可使用 $ACTIVE_TEAM / $WORKSPACE / $BUSINESS / $IDL）：
#   source scripts/active-team.sh
#   echo "$ACTIVE_TEAM"

set -euo pipefail

HARNESS_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# 简易 YAML 读取（依赖 scripts/yaml-get.js）
yaml_get() {
  node "$HARNESS_ROOT/scripts/yaml-get.js" "$1" "$2" 2>/dev/null || true
}

SERVICE_MATRIX="$HARNESS_ROOT/.service-matrix/dependencies.yaml"
LOCAL_YAML="$HARNESS_ROOT/.harness/local.yaml"

# 解析 ACTIVE_TEAM
ACTIVE_TEAM="${HARNESS_TEAM:-}"
if [[ -z "$ACTIVE_TEAM" ]] && [[ -f "$LOCAL_YAML" ]]; then
  ACTIVE_TEAM="$(yaml_get "$LOCAL_YAML" active_team)"
fi
if [[ -z "$ACTIVE_TEAM" ]]; then
  ACTIVE_TEAM="$(yaml_get "$SERVICE_MATRIX" default_team)"
fi

if [[ -z "$ACTIVE_TEAM" ]]; then
  echo "[active-team] 未能解析 active team。请设置 \$HARNESS_TEAM 或在 .harness/local.yaml 配置 active_team。" >&2
  return 1 2>/dev/null || exit 1
fi

# 取 team 级 business_repo / idl_repo（缺失时回退到根级）
BUSINESS="$(yaml_get "$SERVICE_MATRIX" "teams.${ACTIVE_TEAM}.business_repo")"
[[ -z "$BUSINESS" ]] && BUSINESS="$(yaml_get "$SERVICE_MATRIX" business_repo)"

IDL="$(yaml_get "$SERVICE_MATRIX" "teams.${ACTIVE_TEAM}.idl_repo")"
[[ -z "$IDL" ]] && IDL="$(yaml_get "$SERVICE_MATRIX" idl_repo)"

WORKSPACE="$(yaml_get "$SERVICE_MATRIX" workspace)"

# 允许 local.yaml 用 business_repo_abs / idl_repo_abs 直接覆盖
LOCAL_BUSINESS_ABS=""
LOCAL_IDL_ABS=""
if [[ -f "$LOCAL_YAML" ]]; then
  LOCAL_BUSINESS_ABS="$(yaml_get "$LOCAL_YAML" business_repo_abs)"
  LOCAL_IDL_ABS="$(yaml_get "$LOCAL_YAML" idl_repo_abs)"
fi

# 计算绝对路径
if [[ -n "$LOCAL_BUSINESS_ABS" ]]; then
  BUSINESS_ABS="$LOCAL_BUSINESS_ABS"
else
  BUSINESS_ABS="$HARNESS_ROOT/$WORKSPACE/$BUSINESS"
fi
if [[ -n "$LOCAL_IDL_ABS" ]]; then
  IDL_ABS="$LOCAL_IDL_ABS"
else
  IDL_ABS="$HARNESS_ROOT/$WORKSPACE/$IDL"
fi

export ACTIVE_TEAM WORKSPACE BUSINESS IDL BUSINESS_ABS IDL_ABS

# 仅当作为脚本执行时打印
if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
  cat <<EOF
ACTIVE_TEAM=$ACTIVE_TEAM
WORKSPACE=$WORKSPACE
BUSINESS=$BUSINESS
IDL=$IDL
BUSINESS_ABS=$BUSINESS_ABS
IDL_ABS=$IDL_ABS
EOF
fi
