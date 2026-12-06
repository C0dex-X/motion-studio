#!/usr/bin/env bash
# MOTION-STUDIO installer for macOS (Apple Silicon or Intel, macOS 13+).
# Installs only what's missing, pins every version from studio.lock.json, verifies everything,
# and writes documentation/SETUP-REPORT.md. Safe to run again at any time (nothing is deleted).
#
# Run from the MOTION-STUDIO folder:
#   bash install/macos.sh
#   bash install/macos.sh --modules 3d,higgsfield --agent claude
#   add --yes to skip the confirmation questions (used by AI agents and CI); --skip-render to skip test renders.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

MODULES=""; AGENT="claude"; YES=0; SKIP_RENDER=0
while [ $# -gt 0 ]; do
  case "$1" in
    --modules) MODULES="$2"; shift 2;;
    --agent) AGENT="$2"; shift 2;;
    --yes|-y) YES=1; shift;;
    --skip-render) SKIP_RENDER=1; shift;;
    *) echo "Unknown option: $1"; exit 1;;
  esac
done
case "$AGENT" in claude|codex|both|none) ;; *) echo "--agent must be claude, codex, both or none"; exit 1;; esac

say() { printf '%s\n' "$*"; }
step() { printf '\n\033[36m▶ %s\033[0m\n' "$*"; }
has() { command -v "$1" >/dev/null 2>&1; }
confirm() { [ "$YES" = 1 ] && return 0; read -r -p "$1 [Y/n] " a; [ -z "$a" ] || [[ "$a" =~ ^[yY] ]]; }

say "MOTION-STUDIO installer · macOS"
say "Folder: $ROOT"
[ -f studio.lock.json ] || { say "studio.lock.json not found. Run this from inside the MOTION-STUDIO folder."; exit 1; }
[ "$(uname)" = "Darwin" ] || { say "This installer is for macOS. On Windows use install/windows.ps1."; exit 1; }

if [ -z "$MODULES" ]; then
  say ""; say "Which modules? (CORE = 2D/2.5D engine, always installed)"
  say "  3d          Blender 5.2 LTS + Blender MCP (free)"
  say "  higgsfield  Higgsfield AI: Blender add-on + MCP (paid plan with credits)"
  say "  artlist     Artlist AI: MCP (paid plan with AI credits, optional)"
  say "  research    Research helper: Firecrawl Cloud (free plan, browser sign-in)"
  if [ "$YES" = 1 ]; then MODULES="core"; else read -r -p "Type them separated by commas (e.g. 3d,higgsfield,research), or press Enter for CORE only: " MODULES; fi
fi
MODS="core"; for m in $(echo "$MODULES" | tr ',' ' ' | tr 'A-Z' 'a-z'); do [ "$m" != core ] && MODS="$MODS,$m"; done
WANT3D=0; [[ ",$MODS," == *",3d,"* ]] && WANT3D=1

step "Checking this Mac"
NEED_BREW=()
if ! has brew; then say "  Homebrew: missing (needed to install the tools)"; fi
NODE_OK=0
if has node; then V="$(node -v | tr -d v)"; MAJ="${V%%.*}"; if [ "$MAJ" -ge 22 ] && [ "$MAJ" -lt 27 ]; then NODE_OK=1; fi; say "  node $V $([ $NODE_OK = 1 ] && echo OK || echo '(needs 22-26)')"; else say "  node: missing"; fi
[ $NODE_OK = 1 ] || NEED_BREW+=("node@24")
if has ffmpeg && has ffprobe; then say "  ffmpeg OK"; else say "  ffmpeg: missing"; NEED_BREW+=("ffmpeg"); fi
if has git; then say "  git OK"; else say "  git: missing"; NEED_BREW+=("git"); fi
BLENDER_APP="/Applications/Blender.app/Contents/MacOS/Blender"
NEED_BLENDER=0
if [ $WANT3D = 1 ]; then
  if [ -x "$BLENDER_APP" ] && "$BLENDER_APP" --version 2>/dev/null | head -1 | grep -q "Blender 5\.2"; then say "  Blender 5.2 OK"; else say "  Blender 5.2 LTS: missing"; NEED_BLENDER=1; fi
  if has uv; then say "  uv OK"; else say "  uv: missing"; NEED_BREW+=("uv"); fi
fi
AGENT_MISSING=()
if { [ "$AGENT" = claude ] || [ "$AGENT" = both ]; } && ! has claude; then AGENT_MISSING+=("Claude Code"); fi
if { [ "$AGENT" = codex ] || [ "$AGENT" = both ]; } && ! has codex; then AGENT_MISSING+=("Codex"); fi

step "Plan"
say "  Modules: $MODS · Agent: $AGENT"
has brew || say "  install: Homebrew"
for f in "${NEED_BREW[@]+"${NEED_BREW[@]}"}"; do say "  install: $f"; done
[ $NEED_BLENDER = 1 ] && say "  install: Blender 5.2 LTS"
for a in "${AGENT_MISSING[@]+"${AGENT_MISSING[@]}"}"; do say "  install: $a"; done
say "  then: HyperFrames CLI (pinned), skills + libraries (pinned, checksum-verified), Remotion engine (lockfile), agent config, tests"
confirm "Go ahead?" || { say "Nothing changed."; exit 0; }

if ! has brew; then
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  [ -x /opt/homebrew/bin/brew ] && eval "$(/opt/homebrew/bin/brew shellenv)"
  [ -x /usr/local/bin/brew ] && eval "$(/usr/local/bin/brew shellenv)"
fi
for f in "${NEED_BREW[@]+"${NEED_BREW[@]}"}"; do
  brew install "$f"
  if [ "$f" = "node@24" ]; then brew link --overwrite --force node@24 || true; NODE_PREFIX="$(brew --prefix node@24)"; export PATH="$NODE_PREFIX/bin:$PATH"; fi
done
if [ $NEED_BLENDER = 1 ]; then
  if brew info --cask blender@lts >/dev/null 2>&1 && brew info --cask blender@lts | head -1 | grep -q "5\.2"; then
    brew install --cask blender@lts
  else
    say "  ! Homebrew doesn't offer Blender 5.2 LTS right now. Download the macOS build of Blender 5.2 LTS from https://www.blender.org/download/lts/ , drag it into Applications, then run this script again."
  fi
fi
for a in "${AGENT_MISSING[@]+"${AGENT_MISSING[@]}"}"; do
  if [ "$a" = "Claude Code" ]; then curl -fsSL https://claude.ai/install.sh | bash; export PATH="$HOME/.local/bin:$PATH"; fi
  if [ "$a" = "Codex" ]; then npm install -g @openai/codex; fi
done
for c in node npm ffmpeg; do has "$c" || { say "$c still isn't available. Open a new Terminal window and run the installer again."; exit 1; }; done

LOCKV() { node -e "const l=require('./studio.lock.json');console.log($1)"; }
step "npm settings"
node -e "const l=require('./studio.lock.json');for(const[k,v]of Object.entries(l.npmConfig))console.log(k+' '+v)" | while read -r k v; do npm config set "$k" "$v"; done
HFV="$(LOCKV l.hyperframes.cli)"
step "HyperFrames CLI $HFV"
if has hyperframes && hyperframes --version 2>/dev/null | grep -q "$HFV"; then say "  already $HFV"; else npm install -g "hyperframes@$HFV" --prefer-online; fi
step "Skills and libraries (pinned, checksum-verified)"
node scripts/studio.mjs fetch
step "Remotion engine (exact lockfile)"
( cd engines/remotion && { [ -f node_modules/remotion/package.json ] || npm ci --no-audit --no-fund; } && npx remotion browser ensure )
if [ $WANT3D = 1 ] && has uvx; then
  PKG="$(LOCKV l.blenderMcp.package)==$(LOCKV l.blenderMcp.version)"
  step "Blender MCP add-on ($PKG)"
  UV_PYTHON_PREFERENCE=only-managed uvx --python "$(LOCKV l.tools.python.blenderMcp)" "$PKG" install-addon || say "  ! add-on install reported a problem; the agent will help in Blender."
fi
step "Agent configuration"
node scripts/studio.mjs configure --modules "$MODS" --agent "$AGENT"
step "Verification"
if [ $SKIP_RENDER = 1 ]; then node scripts/studio.mjs doctor || true; else node scripts/studio.mjs doctor --render || true; fi

step "Your turn (only you can do these)"
i=1
say "  $i. Sign in to HyperFrames (free music, SFX, voice):  hyperframes auth login"; i=$((i+1))
if [ $WANT3D = 1 ]; then say "  $i. Open Blender → Settings → Add-ons → enable 'MCP for Blender'. In the 3D view press N → MCP for Blender → Start MCP Server."; i=$((i+1)); fi
if [[ ",$MODS," == *",higgsfield,"* ]]; then say "  $i. Download the Higgsfield add-on from https://higgsfield.ai/plugins/blender (keep it zipped), drag it onto Blender and sign in."; i=$((i+1)); fi
if [[ ",$MODS," == *",higgsfield,"* || ",$MODS," == *",artlist,"* || ",$MODS," == *",research,"* ]] && [ "$AGENT" != none ]; then
  if [ "$AGENT" != codex ]; then say "  $i. Start Claude Code here (claude), approve the project MCP servers, then type /mcp and Authenticate each AI service."; else say "  $i. Run codex mcp login for each AI service (higgsfield, higgsfield-bridge, artlist, firecrawl)."; fi
  i=$((i+1))
fi
say "  $i. Start a new agent session in this folder and say: 'Check the studio is ready.'"
say ""; say "Report: documentation/SETUP-REPORT.md"
