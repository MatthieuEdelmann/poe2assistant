#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
source "$ROOT/dependencies.env"
export PATH="$HOME/.local/bin:$PATH"
export LUA_CPATH="$HOME/.local/lib/?.so;${LUA_CPATH:-;}"
for cmd in git node npm luajit; do command -v "$cmd" >/dev/null || { echo "Missing: $cmd" >&2; exit 1; }; done
luajit -e 'require("lua-utf8")'

checkout() {
  local url="$1" dir="$2" rev="$3"
  if [[ ! -d "$dir/.git" ]]; then
    mkdir -p "$dir"
    git -C "$dir" init -q
    git -C "$dir" fetch --depth 1 "$url" "$rev"
    git -C "$dir" checkout --detach FETCH_HEAD
  fi
  if [[ "$(git -C "$dir" rev-parse HEAD)" != "$rev" ]]; then
    echo "Unexpected revision in $dir. Preserve local changes and install the revision in dependencies.env." >&2
    exit 1
  fi
}
checkout https://github.com/hetri-courses/pob2-mcp.git "$ROOT/vendor/pob2-mcp" "$POB2_MCP_REV"
checkout https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2.git "$ROOT/vendor/PathOfBuilding-PoE2" "$POB2_REV"

MCP="$ROOT/vendor/pob2-mcp"
POB="$ROOT/vendor/PathOfBuilding-PoE2"
if [[ -n "$(git -C "$MCP" status --porcelain --untracked-files=no)" ]]; then
  echo 'The MCP dependency has local changes; preserve them before setup.' >&2
  exit 1
fi
# Do not overwrite an existing user-edited headless wrapper or API patch.
while IFS= read -r -d '' patch; do
  relative="${patch#"$MCP/lua-patches/"}"
  target="$POB/src/$relative"
  if [[ -f "$target" ]] && ! cmp -s "$patch" "$target"; then
    if ! git -C "$POB" ls-files --error-unmatch "src/$relative" >/dev/null 2>&1 ||
       ! git -C "$POB" diff --quiet HEAD -- "src/$relative"; then
      echo "Refusing to overwrite local changes: $target" >&2
      exit 1
    fi
  fi
done < <(find "$MCP/lua-patches" -type f -print0)
cp -R "$MCP/lua-patches/." "$POB/src/"
(cd "$MCP" && npm ci --ignore-scripts --no-audit --no-fund && npm run build)
luajit "$MCP/tools/treelua-to-json.lua" \
  "$POB/src/TreeData/$POB_TREE_VERSION/tree.lua" \
  "$POB/src/TreeData/$POB_TREE_VERSION/tree.json" \
  "$POB/runtime/lua/dkjson.lua" "$POB_TREE_VERSION @ $POB2_REV"
mkdir -p "$ROOT/builds" "$ROOT/.cursor" "$ROOT/.codex"
node --input-type=module - "$ROOT" <<'JS'
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const root = process.argv[2];
const args = [`${root}/scripts/start-pob2-mcp.sh`];
for (const file of ['.mcp.json', '.cursor/mcp.json']) {
  const target = `${root}/${file}`;
  const config = existsSync(target) ? JSON.parse(readFileSync(target, 'utf8').replace(/^\uFEFF/, '')) : {};
  config.mcpServers ??= {};
  config.mcpServers.pob2 ??= {command: 'bash', args};
  writeFileSync(target, JSON.stringify(config, null, 2) + '\n');
}
const toml = `[mcp_servers.pob2]\ncommand = "bash"\nargs = ${JSON.stringify(args)}\nstartup_timeout_sec = 120\ntool_timeout_sec = 120\n`;
const target = `${root}/.codex/config.toml`;
const previous = existsSync(target) ? readFileSync(target, 'utf8') : '';
if (!/^\s*\[mcp_servers\.pob2(?:\.|\])/m.test(previous)) {
  writeFileSync(target, previous + (previous.endsWith('\n') || !previous ? '' : '\n') + '\n' + toml);
}
JS
echo 'Installed. Verify with: node tests/smoke.mjs'
