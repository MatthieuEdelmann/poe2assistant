#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
source "$ROOT/dependencies.env"
export PATH="$HOME/.local/bin:$PATH"
export POB_FORK_PATH="$ROOT/vendor/PathOfBuilding-PoE2/src"
export POB_TREE_VERSION
export POB_API_STDIO=1
export POB2_POOL_SIZE=0
export POB2_HOT_RELOAD=0
export LUA_CPATH="$HOME/.local/lib/?.so;${LUA_CPATH:-;}"
if [[ ! -f "$ROOT/vendor/pob2-mcp/build/index.js" || ! -f "$POB_FORK_PATH/API/Server.lua" ]]; then
  echo 'Run scripts/setup-pob2-mcp.sh first.' >&2
  exit 1
fi
cd "$POB_FORK_PATH"
exec node "$ROOT/vendor/pob2-mcp/build/index.js"
