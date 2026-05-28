#!/usr/bin/env bash
# scripts/check-three-repo-sync.sh
# 阶段 4.3 服务仓库检查门禁的实现。
# 用法：./scripts/check-three-repo-sync.sh <requirement-id>

set -euo pipefail

REQ_ID="${1:-}"
if [[ -z "$REQ_ID" ]]; then
  echo "用法: $0 <requirement-id>" >&2
  exit 2
fi

HARNESS_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$HARNESS_ROOT"

# 读取 dependencies.yaml + 解析 Active Team（含三级优先级）
if ! command -v node >/dev/null 2>&1; then
  echo "需要 node（用于解析 YAML）" >&2
  exit 2
fi
YQ() { node "$HARNESS_ROOT/scripts/yaml-get.js" "$HARNESS_ROOT/.service-matrix/dependencies.yaml" "$1"; }
ACTIVE_TEAM=$(node "$HARNESS_ROOT/scripts/resolve-active-team.js" --field team)
WORKSPACE=$(YQ workspace)
BUSINESS=$(node "$HARNESS_ROOT/scripts/resolve-active-team.js" --field business_repo)
IDL=$(node "$HARNESS_ROOT/scripts/resolve-active-team.js" --field idl_repo)
BRANCH=$(git rev-parse --abbrev-ref HEAD)

echo "== Gate 4.3 service-repo-check =="
echo "Active team:    $ACTIVE_TEAM"
echo "Harness branch: $BRANCH"
echo "Workspace:      $WORKSPACE"
echo "Business repo:  $BUSINESS"
echo "IDL repo:       $IDL"
echo

OUT="requirements/${REQ_ID}/gates/4.3-service-repo-check.md"
mkdir -p "$(dirname "$OUT")"

VERDICT="PASSED"
FINDINGS=()

# C4.3.1 分支命名格式
if [[ ! "$BRANCH" =~ ^feature/[^/]+/[A-Z0-9_-]+$ ]]; then
  VERDICT="BLOCKED"
  FINDINGS+=("C4.3.1 Harness 仓分支名不合规: $BRANCH（应为 feature/{devops-name}/{tapd-id}）")
fi

# C4.3.2 业务仓同名分支
BUSINESS_PATH="$WORKSPACE/$BUSINESS"
if [[ -d "$BUSINESS_PATH/.git" ]] || [[ -f "$BUSINESS_PATH/.git" ]]; then
  if ! git -C "$BUSINESS_PATH" rev-parse --verify "$BRANCH" >/dev/null 2>&1; then
    VERDICT="BLOCKED"
    FINDINGS+=("C4.3.2 业务仓 $BUSINESS 不存在同名分支: $BRANCH")
  fi
else
  VERDICT="BLOCKED"
  FINDINGS+=("C4.3.2 业务仓路径不存在或非 git 仓: $BUSINESS_PATH")
fi

# C4.3.3 IDL 仓同名分支（仅当 features.json 中有 idl_change=true）
FEATURES="requirements/${REQ_ID}/tasks/features.json"
IDL_NEEDED=false
if [[ -f "$FEATURES" ]] && command -v jq >/dev/null 2>&1; then
  if jq -e '[.features[] | select(.idl_change == true)] | length > 0' "$FEATURES" >/dev/null; then
    IDL_NEEDED=true
  fi
fi

if [[ "$IDL_NEEDED" == "true" ]]; then
  IDL_PATH="$WORKSPACE/$IDL"
  if [[ -d "$IDL_PATH/.git" ]] || [[ -f "$IDL_PATH/.git" ]]; then
    if ! git -C "$IDL_PATH" rev-parse --verify "$BRANCH" >/dev/null 2>&1; then
      VERDICT="BLOCKED"
      FINDINGS+=("C4.3.3 IDL 仓 $IDL 不存在同名分支: $BRANCH")
    fi
  else
    VERDICT="BLOCKED"
    FINDINGS+=("C4.3.3 IDL 仓路径不存在或非 git 仓: $IDL_PATH")
  fi
fi

# C4.3.4 services repo_path 解析后路径存在
if [[ -f "$FEATURES" ]] && command -v jq >/dev/null 2>&1; then
  SERVICES_IN_USE=$(jq -r '[.features[].service] | unique | .[]' "$FEATURES")
  for svc in $SERVICES_IN_USE; do
    RAW_PATH=$(YQ "services.${svc}.repo_path")
    if [[ -z "$RAW_PATH" ]]; then
      VERDICT="BLOCKED"
      FINDINGS+=("C4.3.4 service $svc 在 dependencies.yaml 中无 repo_path")
      continue
    fi
    EXPANDED="${RAW_PATH//\{business-repo\}/$BUSINESS_PATH}"
    EXPANDED="${EXPANDED//\{idl-repo\}/$WORKSPACE/$IDL}"
    if [[ ! -d "$EXPANDED" ]]; then
      VERDICT="BLOCKED"
      FINDINGS+=("C4.3.4 service $svc 解析路径不存在: $EXPANDED")
    fi
  done
fi

# 写门禁文件
TS=$(date '+%Y-%m-%d %H:%M')
{
  echo "# Gate 4.3 服务仓库检查"
  echo
  echo "- **结论**: $VERDICT"
  echo "- **审查时间**: $TS"
  echo "- **审查者**: scripts/check-three-repo-sync.sh"
  echo "- **Active Team**: $ACTIVE_TEAM"
  echo "- **当前分支**: $BRANCH"
  echo "- **业务仓**: $BUSINESS_PATH"
  echo "- **IDL 仓**: $WORKSPACE/$IDL"
  echo
  echo "## 详细发现"
  echo
  if [[ ${#FINDINGS[@]} -eq 0 ]]; then
    echo "无（全部检查项通过）"
  else
    for f in "${FINDINGS[@]}"; do
      echo "- $f"
    done
  fi
  echo
  echo "## 建议动作"
  echo
  if [[ "$VERDICT" == "PASSED" ]]; then
    echo "- 可进入阶段 4.4 编码循环"
  else
    echo "- 在缺失的仓库执行：git checkout -b $BRANCH"
    echo "- 重新触发 /requirement:gate-check"
  fi
} > "$OUT"

echo "$VERDICT — 详见 $OUT"
[[ "$VERDICT" == "PASSED" ]] || exit 1
