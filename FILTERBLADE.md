# FilterBlade MCP

Edit PoE2 loot filters in a live FilterBlade session. This is the community
[GafGafGaf5612/filterblade-mcp](https://github.com/GafGafGaf5612/filterblade-mcp)
integration, pinned in [dependencies.env](dependencies.env).

## Setup on Windows

Requires Git, Node.js 22.14+ with npm, and Google Chrome. This integration runs
natively on Windows, independently of the PoB2 engine's WSL requirements.

From the repository root:

```powershell
./scripts/setup-filterblade-mcp.ps1
```

The setup installs the pinned server under `%LOCALAPPDATA%/filterblade-mcp`,
builds it and registers it in the ignored local Codex, Cursor and Claude Code
configurations. Other MCP servers are preserved. Reload the client's project
connection after setup. Codex loads project configuration only for trusted
checkouts; open this repository as the project when using its configuration.

Optional parameters:

- `-InstallDir <path>`: use a different installation directory.
- `-ChromePath <chrome.exe>`: use a specific Chrome installation.
- `-NpmCliPath <npm-cli.js>`: use npm supplied separately from Node.
- `-SkipInstall`: register an already built installation at the pinned revision.

The launcher honors `FILTERBLADE_MCP_DIR`, `FILTERBLADE_CHROME_PATH` and
`FILTERBLADE_PROJECT_ROOT`. When present, the existing portable Chrome at
`%LOCALAPPDATA%/filterblade-mcp-tooling/chrome-win64/chrome.exe` is a fallback.
Setup does not download Chrome or modify browser settings.

## Terminal access

```powershell
node scripts/filterblade.mjs --list
node scripts/filterblade.mjs calls.json
```

`calls.json` contains an array of calls using the discovered schemas:

```json
[{"name":"fb_status","arguments":{}}]
```

The client uses the installed server's MCP SDK. Calls in one file share a
connection; the browser remains open when the client exits. Don't run two
clients against the same project/profile simultaneously.

## Editing workflow

Follow the [bundled upstream skill](.agents/skills/poe2-lootfilter/SKILL.md).
Log in manually in the dedicated Chrome profile. The server must pass its
self-test before edits; an upstream app/filter update can require refreshing
the golden baseline with the user's agreement.

Load the user's actual saved filter, preview edits, apply, inspect the diff and
save a local checkpoint. Cloud saving and export are separate actions. Run
exports through MCP tools; never hand-edit generated files. `state/`, `.data/`
and `filters/` are local and ignored by Git.

The bundled skill is copied from the pinned upstream revision under its
[MIT license](.agents/skills/poe2-lootfilter/LICENSE).
