param(
    [string]$InstallDir = (Join-Path $env:LOCALAPPDATA 'filterblade-mcp'),
    [string]$ChromePath,
    [string]$NpmCliPath,
    [switch]$SkipInstall
)
$ErrorActionPreference = 'Stop'
if ($env:OS -ne 'Windows_NT') { throw 'FilterBlade setup currently targets Windows.' }
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$DependencyRoot = [IO.Path]::GetFullPath($InstallDir)
$NodeExecutable = (Get-Command node -ErrorAction Stop).Source
Get-Command git -ErrorAction Stop | Out-Null
$NodeVersion = [version]((& $NodeExecutable --version).TrimStart('v'))
if ($NodeVersion -lt [version]'22.14.0') { throw 'Node.js 22.14 or newer is required.' }
$RevisionMatch = Select-String -LiteralPath (Join-Path $ProjectRoot 'dependencies.env') -Pattern '^FILTERBLADE_MCP_REV=([a-f0-9]{40})$'
if (-not $RevisionMatch) { throw 'Missing pinned FILTERBLADE_MCP_REV in dependencies.env.' }
$Revision = $RevisionMatch.Matches[0].Groups[1].Value
if ($ChromePath -and -not (Test-Path -LiteralPath $ChromePath -PathType Leaf)) { throw 'ChromePath does not exist.' }

function Assert-NativeSuccess([string]$Action) {
    if ($LASTEXITCODE -ne 0) { throw "$Action failed (exit $LASTEXITCODE)." }
}

if (-not (Test-Path -LiteralPath (Join-Path $DependencyRoot '.git'))) {
    if ($SkipInstall) { throw 'SkipInstall requires an existing installation.' }
    git clone --no-checkout https://github.com/GafGafGaf5612/filterblade-mcp.git $DependencyRoot
    Assert-NativeSuccess 'Git clone'
    git -C $DependencyRoot checkout --detach $Revision
    Assert-NativeSuccess 'Pinned checkout'
}
$InstalledRevision = git -C $DependencyRoot rev-parse HEAD
Assert-NativeSuccess 'Reading dependency revision'
if ($InstalledRevision -ne $Revision) { throw 'Installed revision differs from dependencies.env. Preserve local changes and use a clean InstallDir.' }
# git apply checks the exact compatibility hunks without resetting local work.
# Approved golden-baseline refreshes elsewhere in the clone remain untouched.
& $NodeExecutable (Join-Path $PSScriptRoot 'apply-filterblade-compat.mjs') $DependencyRoot
Assert-NativeSuccess 'Applying FilterBlade compatibility fixes'

if (-not $SkipInstall) {
    if (-not $NpmCliPath) {
        $PortableNpm = Join-Path $env:LOCALAPPDATA 'filterblade-mcp-tooling/package/bin/npm-cli.js'
        if (Test-Path -LiteralPath $PortableNpm) { $NpmCliPath = $PortableNpm }
    }
    if ($NpmCliPath) {
        $NpmExecutable = $NodeExecutable
        $NpmPrefix = @((Resolve-Path -LiteralPath $NpmCliPath).Path)
    } else {
        $NpmExecutable = (Get-Command npm.cmd -ErrorAction Stop).Source
        $NpmPrefix = @()
    }
    Push-Location $DependencyRoot
    try {
        & $NpmExecutable @NpmPrefix ci --ignore-scripts --no-audit --no-fund
        Assert-NativeSuccess 'npm ci'
        & $NpmExecutable @NpmPrefix run build
        Assert-NativeSuccess 'FilterBlade build'
    } finally { Pop-Location }
} else {
    $TypeScriptCli = Join-Path $DependencyRoot 'node_modules/typescript/bin/tsc'
    if (-not (Test-Path -LiteralPath $TypeScriptCli)) { throw 'SkipInstall requires existing dependencies. Run setup without SkipInstall.' }
    Push-Location $DependencyRoot
    try {
        & $NodeExecutable $TypeScriptCli -p tsconfig.json
        Assert-NativeSuccess 'FilterBlade compatibility build'
    } finally { Pop-Location }
}
if (-not (Test-Path -LiteralPath (Join-Path $DependencyRoot 'dist/mcp/server.js'))) { throw 'Built MCP server is missing.' }
$ConfigureArgs = @((Join-Path $PSScriptRoot 'configure-filterblade-mcp.mjs'), $DependencyRoot)
if ($ChromePath) { $ConfigureArgs += (Resolve-Path -LiteralPath $ChromePath).Path }
& $NodeExecutable @ConfigureArgs
Assert-NativeSuccess 'MCP configuration'
Write-Output 'Installed. Discover tools with: node scripts/filterblade.mjs --list'
