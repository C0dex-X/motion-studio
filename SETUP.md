# MOTION-STUDIO · setup runbook (for the AI agent)

**This file is for the AI agent (Claude Code or Codex).** Every computer must end up with an **identical** studio, so you **don't improvise installs**: you run the official installer, help the person through the steps only a human can do, and prove the result.

## Rules
1. **Use the installer, not your own commands.** Versions come from `studio.lock.json`. Never install other versions, `@latest`, or extra tools to "fix" something. If the installer fails, read its message, fix the cause it names (network, permission, missing prerequisite) and run it again. If it says a checksum didn't match, **stop and tell the person**.
2. **Ask before** anything that installs software, needs admin, or costs money or credits. The installer asks too; don't pass `-Yes`/`--yes` unless the person has said yes to the plan you showed them.
3. **Never delete files.** The installer never does either: it renames old copies (`*.old-…`, `*.bak`).
4. **Proof or it didn't happen.** The doctor report (`documentation/SETUP-REPORT.md`) is the evidence. Read it and quote the numbers.

## Step 1 · Ask once
Ask the person in one message:
- **Modules:** `3d` (Blender 5.2 LTS + Blender MCP, free) · `higgsfield` (paid plan with credits) · `research` (Firecrawl Cloud, free plan, browser sign-in; recommended for client work) · `artlist` (optional, paid). CORE is always included, and so are the six creative roles.
- **Agent:** `claude`, `codex` or `both`.

Give an honest recommendation: 3D wants 16 GB+ RAM and a dedicated GPU, but heavy renders can run on another PC (`documentation/RENDER-ON-ANOTHER-PC.md`).

## Step 2 · Run the installer for this computer
**Windows** (PowerShell, from the MOTION-STUDIO folder):
```powershell
powershell -ExecutionPolicy Bypass -File .\install\windows.ps1 -Modules 3d,higgsfield -Agent claude
```
**macOS** (Terminal, from the MOTION-STUDIO folder):
```bash
bash install/macos.sh --modules 3d,higgsfield --agent claude
```
The installer:
1. Checks the PC and shows a plan.
2. Installs only what's missing.
3. Pins the HyperFrames CLI.
4. Downloads the skills at fixed commits and the libraries at fixed versions, **checking every file's sha256**.
5. Installs Remotion from its lockfile.
6. Writes the agent config: `.mcp.json` / `.codex/config.toml` plus the plugins.
7. Runs `node scripts/studio.mjs doctor --render`.

If a newly installed tool isn't found, open a new terminal and run the installer again (it's safe to repeat).

## Step 3 · The human steps (guide them one at a time)
The installer prints them at the end. For each one: tell the person exactly what to click, wait, then confirm it worked.
1. `hyperframes auth login`: a free sign-in in the browser (expires after about 10 days; renew with the same command).
2. **3d:** Blender → Edit (macOS: Blender) → Preferences/Settings → Add-ons → enable **MCP for Blender**. In the 3D view press **N** → **MCP for Blender** → **Start MCP Server**.
3. **higgsfield:**
   1. Download the add-on .zip from https://higgsfield.ai/plugins/blender and **keep it zipped**.
   2. Drag it onto Blender and sign in on the floating bar.
4. **AI services:**
   - **Claude Code:** start `claude` in this folder, approve the project MCP servers from `.mcp.json`, then type `/mcp` → each service → **Authenticate**.
   - **Codex:** run `codex mcp login <name>` for each service.
5. Start a **new agent session** (MCP tools and skills load at session start).

## Step 4 · Prove the live connections (free)
- **3d:**
  1. Read the Blender scene info.
  2. Add a cube named `studio_test`.
  3. Take a viewport screenshot and **look** at it.
- **higgsfield:**
  1. Ask the `higgsfield` MCP for the **credit balance** and the recent generations list.
  2. Read what `higgsfield-bridge` sees in the open scene.
  Don't generate anything.
- **research:** ask the `firecrawl` connector to read one public page (for example the brand's homepage) and confirm it returns text. That's 1 credit.
- **artlist:** search the music catalog (for example "dark cinematic trailer") and list the voices. Don't generate anything.

## Step 5 · Finish
1. Run `node scripts/studio.mjs doctor` once more.
2. Add a short section to the end of `documentation/SETUP-REPORT.md` with the Step 4 results (PASS/FAIL plus what you saw).
3. Tell the person:
   - the result
   - the studio version and lock hash from the report (two studios with the same hash and all PASS are identical)
   - how to start a first project (`documentation/WORKFLOW.md`)

## Upgrading an older MOTION-STUDIO
1. **Don't install over it.** Put the new release in a new folder.
2. Run the installer there.
3. Then **move** (don't copy and delete) `projects/`, `assets/`, `exports/` and `blender/` contents from the old folder into the new one.
4. Copy across any extra skills the person added to `.claude/skills/` and `.agents/skills/`.
5. Keep the old folder until the person confirms everything is there.
