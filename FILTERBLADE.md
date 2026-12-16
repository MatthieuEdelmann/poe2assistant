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
- `-SkipInstall`: skip npm installation, rebuild existing dependencies and register.

The launcher honors `FILTERBLADE_MCP_DIR`, `FILTERBLADE_CHROME_PATH` and
`FILTERBLADE_PROJECT_ROOT`. When present, the existing portable Chrome at
`%LOCALAPPDATA%/filterblade-mcp-tooling/chrome-win64/chrome.exe` is a fallback.
Setup does not download Chrome or modify browser settings.

## Background connection

The project launcher forces `FILTERBLADE_BACKGROUND=1`: it attaches to the
dedicated Chrome session without bringing it to the foreground. It refuses to
launch Chrome or open tabs when no existing FilterBlade tab is available.
Open the dedicated profile yourself for the first login. For example, with
Chrome installed at the standard location:

```powershell
& 'C:/Program Files/Google/Chrome/Application/chrome.exe' --remote-debugging-port=57646 "--user-data-dir=$env:LOCALAPPDATA/poe2-filter-agent/chrome-profile" 'https://www.filterblade.xyz/?game=Poe2'
```

The [compatibility patch](patches/filterblade-mcp-compat.patch) targets the pinned
upstream revision. It fixes strictness object selection and completion checks,
reloads all game data when switching games, rebuilds clean filters, persists new
rule visibility, normalizes numeric-condition comparisons, and validates
custom-condition previews without changing the live filter. Setup applies it
idempotently and rebuilds. Conflicts stop setup
without resetting local changes. Approved local golden-baseline updates are
preserved; setup never refreshes or approves them automatically.

The patch includes seven regression tests that run without Chrome:

```powershell
# From the installed filterblade-mcp directory
node --import tsx --test tests/unit/project-compat.test.ts
```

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
