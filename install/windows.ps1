<#
  MOTION-STUDIO installer for Windows 10/11.
  Installs only what's missing, pins every version from studio.lock.json, verifies everything,
  and writes documentation\SETUP-REPORT.md. Safe to run again at any time (nothing is deleted).

  Run from the MOTION-STUDIO folder:
    powershell -ExecutionPolicy Bypass -File .\install\windows.ps1
    powershell -ExecutionPolicy Bypass -File .\install\windows.ps1 -Modules core,3d,higgsfield -Agent claude
    add -Yes to skip the confirmation questions (used by AI agents and CI).
#>
param(
  [string]$Modules = "",
  [ValidateSet("claude","codex","both","none")][string]$Agent = "claude",
  [switch]$Yes,
  [switch]$SkipRender
)
$ErrorActionPreference = "Stop"
$Root = Split-Path $PSScriptRoot -Parent
Set-Location $Root

function Say($m, $c = "Gray") { Write-Host $m -ForegroundColor $c }
function Step($m) { Write-Host ""; Write-Host "▶ $m" -ForegroundColor Cyan }
function Has($cmd) { return [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }
function RefreshPath {
  # keep this session's PATH (e.g. tools added by a CI runner), add anything newly installed,
  # and drop duplicates so PATH never grows past what cmd.exe can handle
  $all = ($env:Path + ";" + [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")) -split ";"
  $seen = @{}; $keep = New-Object System.Collections.Generic.List[string]
  foreach ($p in $all) { $k = $p.Trim().TrimEnd("\").ToLower(); if ($k -and -not $seen.ContainsKey($k)) { $seen[$k] = $true; $keep.Add($p.Trim()) } }
  $env:Path = $keep -join ";"
}
function Confirm($q) {
  if ($Yes) { return $true }
  $a = Read-Host "$q [Y/n]"
  return ($a -eq "" -or $a -match "^[yY]")
}
function WingetInstall($id, $label) {
  Say "  installing $label ($id) …"
  winget install --id $id -e --accept-package-agreements --accept-source-agreements --silent | Out-Host
  RefreshPath
}

Say "MOTION-STUDIO installer · Windows" "White"
Say "Folder: $Root"
if (-not (Test-Path "$Root\studio.lock.json")) { throw "studio.lock.json not found. Run this from inside the MOTION-STUDIO folder." }

# ---- modules ----
if ($Modules -eq "") {
  Say ""
  Say "Which modules? (CORE = 2D/2.5D engine, always installed)"
  Say "  3d          Blender 5.2 LTS + Blender MCP (free)"
  Say "  higgsfield  Higgsfield AI: Blender add-on + MCP (paid plan with credits)"
  Say "  artlist     Artlist AI: MCP (paid plan with AI credits, optional)"
  Say "  research    Research helper: Firecrawl Cloud (free plan, browser sign-in)"
  if ($Yes) { $Modules = "core" } else { $Modules = Read-Host "Type them separated by commas (e.g. 3d,higgsfield,research), or press Enter for CORE only" }
}
$mods = @("core") + (($Modules -split ",") | ForEach-Object { $_.Trim().ToLower() } | Where-Object { $_ -ne "" -and $_ -ne "core" })
$want3d = $mods -contains "3d"

# ---- plan ----
Step "Checking this PC"
$need = @()
$nodeOk = $false
if (Has "node") { $v = (node -v).TrimStart("v"); $maj = [int]($v.Split(".")[0]); $nodeOk = ($maj -ge 22 -and $maj -lt 27); Say "  node $v $(if($nodeOk){'OK'}else{'(needs 22-26)'})" } else { Say "  node: missing" }
if (-not $nodeOk) { $need += ,@("OpenJS.NodeJS.LTS","Node.js LTS") }
if (Has "git") { Say "  git OK" } else { Say "  git: missing"; $need += ,@("Git.Git","Git (Claude Code on Windows needs it)") }
if ((Has "ffmpeg") -and (Has "ffprobe")) { Say "  ffmpeg OK" } else { Say "  ffmpeg: missing"; $need += ,@("Gyan.FFmpeg","FFmpeg") }
if ($want3d) {
  $bl = Get-ChildItem "C:\Program Files\Blender Foundation" -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -like "Blender 5.2*" }
  if ($bl) { Say "  Blender 5.2 OK" } else { Say "  Blender 5.2 LTS: missing"; $need += ,@("BLENDER","Blender 5.2 LTS") }
  if (Has "uv") { Say "  uv OK" } else { Say "  uv: missing"; $need += ,@("astral-sh.uv","uv (runs Blender MCP)") }
}
$agentMissing = @()
if (($Agent -eq "claude" -or $Agent -eq "both") -and -not (Has "claude")) { $agentMissing += "Claude Code" }
if (($Agent -eq "codex" -or $Agent -eq "both") -and -not (Has "codex")) { $agentMissing += "Codex" }

Step "Plan"
Say "  Modules: $($mods -join ', ') · Agent: $Agent"
if ($need.Count) { $need | ForEach-Object { Say "  install: $($_[1])" } } else { Say "  system tools: nothing to install" }
if ($agentMissing.Count) { Say "  install: $($agentMissing -join ', ')" }
Say "  then: HyperFrames CLI (pinned), skills + libraries (pinned, checksum-verified), Remotion engine (lockfile), agent config, tests"
if (-not (Confirm "Go ahead?")) { Say "Nothing changed."; exit 0 }
if ($need.Count -and -not (Has "winget")) { throw "winget (App Installer) is missing. Install 'App Installer' from the Microsoft Store, then run this again." }

# ---- system tools ----
foreach ($n in $need) {
  if ($n[0] -eq "BLENDER") {
    $ids = @("BlenderFoundation.Blender.LTS.5.2")
    $done = $false
    foreach ($id in $ids) {
      winget show --id $id -e *> $null
      if ($LASTEXITCODE -eq 0) { WingetInstall $id "Blender 5.2 LTS"; $done = $true; break }
    }
    if (-not $done) {
      Say "  ! winget has no Blender 5.2 LTS package on this PC. Download the Windows installer of Blender 5.2 LTS from https://www.blender.org/download/lts/ , install it, then run this script again." "Yellow"
    }
  } else { WingetInstall $n[0] $n[1] }
}
RefreshPath
if ($agentMissing -contains "Claude Code") { Say "  installing Claude Code …"; Invoke-RestMethod https://claude.ai/install.ps1 | Invoke-Expression; RefreshPath; $env:Path += ";$env:USERPROFILE\.local\bin" }
if ($agentMissing -contains "Codex") { Say "  installing Codex …"; npm install -g @openai/codex | Out-Host; RefreshPath }
foreach ($c in "node","npm","ffmpeg") { if (-not (Has $c)) { throw "$c still isn't available. Close this window, open a new PowerShell, and run the installer again." } }

# ---- studio ----
$lock = Get-Content "$Root\studio.lock.json" -Raw | ConvertFrom-Json
Step "npm settings"
foreach ($p in $lock.npmConfig.PSObject.Properties) { npm config set $p.Name $p.Value }
Step "HyperFrames CLI $($lock.hyperframes.cli)"
$hv = ""; if (Has "hyperframes") { $hv = (hyperframes --version) 2>$null }
if ("$hv" -notmatch [regex]::Escape($lock.hyperframes.cli)) { npm install -g "hyperframes@$($lock.hyperframes.cli)" --prefer-online | Out-Host; RefreshPath } else { Say "  already $hv" }
Step "Skills and libraries (pinned, checksum-verified)"
node scripts/studio.mjs fetch; if ($LASTEXITCODE -ne 0) { throw "fetch failed" }
Step "Remotion engine (exact lockfile)"
Push-Location "$Root\engines\remotion"
if (-not (Test-Path "node_modules\remotion\package.json")) { npm ci --no-audit --no-fund | Out-Host }
npx remotion browser ensure | Out-Host
Pop-Location
if ($want3d -and (Has "uvx")) {
  Step "Blender MCP add-on ($($lock.blenderMcp.package)==$($lock.blenderMcp.version))"
  $env:UV_PYTHON_PREFERENCE = "only-managed"
  uvx --python $lock.tools.python.blenderMcp "$($lock.blenderMcp.package)==$($lock.blenderMcp.version)" install-addon | Out-Host
}
Step "Agent configuration"
node scripts/studio.mjs configure --modules ($mods -join ",") --agent $Agent
Step "Verification"
if ($SkipRender) { node scripts/studio.mjs doctor } else { node scripts/studio.mjs doctor --render }

# ---- the human steps ----
Step "Your turn (only you can do these)"
$i = 1
Say "  $i. Sign in to HyperFrames (free music, SFX, voice):  hyperframes auth login" "White"; $i++
if ($want3d) { Say "  $i. Open Blender → Edit → Preferences → Add-ons → enable 'MCP for Blender'. In the 3D view press N → MCP for Blender → Start MCP Server." "White"; $i++ }
if ($mods -contains "higgsfield") { Say "  $i. Download the Higgsfield add-on from https://higgsfield.ai/plugins/blender (keep it zipped), drag it onto Blender and sign in." "White"; $i++ }
if ((($mods -contains "higgsfield") -or ($mods -contains "artlist") -or ($mods -contains "research")) -and $Agent -ne "none") {
  if ($Agent -ne "codex") { Say "  $i. Start Claude Code here (claude), approve the project MCP servers, then type /mcp and Authenticate each AI service." "White" }
  else { Say "  $i. Run codex mcp login for each AI service (higgsfield, higgsfield-bridge, artlist, firecrawl)." "White" }
  $i++
}
Say "  $i. Start a new agent session in this folder and say: 'Check the studio is ready.'" "White"
Say ""
Say "Report: documentation\SETUP-REPORT.md" "Green"
