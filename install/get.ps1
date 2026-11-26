# MOTION-STUDIO one-line install for Windows:
#   irm https://raw.githubusercontent.com/C0dex-X/motion-studio/main/install/get.ps1 | iex
# Downloads the pinned release into Desktop\MOTION-STUDIO and starts the installer. Never overwrites an existing studio.
$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$Owner = "C0dex-X"; $Repo = "motion-studio"; $Version = "v2.0.0"
$Desk = [Environment]::GetFolderPath("Desktop")   # also correct when OneDrive moved the Desktop
$Dest = Join-Path $Desk "MOTION-STUDIO"
if (Test-Path $Dest) {
  Write-Host "A MOTION-STUDIO folder already exists, so it won't be touched. Installing the new version next to it." -ForegroundColor Yellow
  $Dest = Join-Path $Desk "MOTION-STUDIO-$Version"
  if (Test-Path $Dest) { throw "$Dest already exists. Nothing changed." }
}
$tmp = Join-Path $env:TEMP ("motion-studio-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $tmp | Out-Null
$zip = Join-Path $tmp "studio.zip"
Write-Host "Downloading MOTION-STUDIO $Version …"
Invoke-WebRequest -UseBasicParsing "https://github.com/$Owner/$Repo/archive/refs/tags/$Version.zip" -OutFile $zip
Expand-Archive -LiteralPath $zip -DestinationPath $tmp
$src = Get-ChildItem $tmp -Directory | Select-Object -First 1
Move-Item $src.FullName $Dest
Write-Host "Studio files are in $Dest" -ForegroundColor Green
& powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Dest "install\windows.ps1")
