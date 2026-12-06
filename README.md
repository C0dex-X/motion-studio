# MOTION-STUDIO

**An AI production studio on your own computer: 2D, 2.5D, 3D and AI video in one pipeline, run by your AI agent (Claude Code or Codex).**
Everyone who installs the same release gets the **same studio**: identical engines, libraries, fonts, skills and rules, pinned in [`studio.lock.json`](studio.lock.json) and checked file by file (sha256).

| Layer | For | Tools |
|---|---|---|
| 2D | typography, graphics, masks, compositing | HyperFrames + GSAP |
| 2.5D | photos, parallax, depth, camera projection | HyperFrames + Three.js |
| 3D | worlds, characters, products, simulations, real cameras | Blender 5.2 LTS + Blender MCP |
| AI | 3D models, scene building, character animation, cinematic video | Higgsfield (recommended) · Artlist (optional) |

**Imagination first:** you describe what's in your head, and the studio pulls it out of you (`vision-catcher`), studies how films create that feeling (`film-eye`), checks it against the real world (`researcher`), sharpens it into 2–3 directions (`idea-sharpener`), shapes the story (`storyteller`), and shows it to you before anything is built (`visualiser`). Then the production team makes it.

**Core principle:** Blender controls the world · the agent orchestrates · Higgsfield helps build the world · AI video gives the cinematic finish · HyperFrames/GSAP/Remotion handle the graphic layer.

📘 **Read the 5-page playbook first:** [docs/MOTION-STUDIO-Playbook-v2.pdf](docs/MOTION-STUDIO-Playbook-v2.pdf)

## Install (Windows 10/11 or macOS 13+)
**Windows**, in PowerShell:
```powershell
irm https://raw.githubusercontent.com/C0dex-X/motion-studio/main/install/get.ps1 | iex
```
**macOS**, in Terminal:
```bash
curl -fsSL https://raw.githubusercontent.com/C0dex-X/motion-studio/main/install/get.sh | bash
```
The installer puts the studio in `Desktop/MOTION-STUDIO`. It asks which modules you want (CORE always; `3d`, `higgsfield`, `research`, `artlist` optional), shows a plan, installs only what's missing, verifies everything and writes `documentation/SETUP-REPORT.md`. It never deletes anything and is safe to run again.

**Prefer letting your AI agent do it?** Download the release zip, open Claude Code or Codex in the folder and say: *"Read SETUP.md and set up this studio."*

### What only you can do (about 5 minutes)
1. Approve the install plan.
2. `hyperframes auth login`: a free sign-in for music, SFX and voice.
3. **3D:** in Blender, enable the **MCP for Blender** add-on, then press **N** → **Start MCP Server**.
4. **Research:** in Claude Code type `/mcp` → firecrawl → sign in with a free Firecrawl account.
5. **Higgsfield:** drag the add-on zip from [higgsfield.ai/plugins/blender](https://higgsfield.ai/plugins/blender) onto Blender (keep it zipped), then sign in.
6. **AI services:** in Claude Code type `/mcp` → Authenticate (Codex: `codex mcp login <name>`).

## Check you have the identical studio
```bash
node scripts/studio.mjs doctor            # add --render to run the test renders
```
The report shows the **studio version and lock hash**. Same hash + all PASS = the same studio as everyone else on that release.

## Use it
Open your agent in the folder (`claude` or `codex`) and describe the job:
- *"Using motion-director, plan a 15-second 9:16 ad for …"*
- *"Use the cinematic-3d skill. New project: a 20-second shot of …"*
- *"I've got an idea in my head. Use vision-catcher and help me get it out."*

The agent plans, builds, checks and stops for your approval at every step that matters. **Nothing that costs AI credits happens without your yes.**

## What it costs
| Part | Cost |
|---|---|
| Claude (with Claude Code) **or** ChatGPT (with Codex) | a plan that includes it |
| HyperFrames sign-in · Blender · Blender MCP · Poly Haven assets | free |
| Higgsfield (recommended for AI) | paid plan + credits |
| Firecrawl Cloud (`research` module) | free plan: about 1,000 pages a month |
| Artlist (optional) | paid plan + AI credits |

PC: 8 GB RAM is fine for 2D. For 3D, 16 GB+ and a dedicated GPU help. AI runs in the cloud, and heavy renders can run on another PC ([guide](documentation/RENDER-ON-ANOTHER-PC.md)).

## Folder map
| Path | What |
|---|---|
| `CLAUDE.md` · `AGENTS.md` | Studio rules (identical; Claude Code / Codex) |
| `SETUP.md` | Setup runbook for the AI agent |
| `studio.lock.json` | Every pinned version and checksum |
| `install/` | `windows.ps1`, `macos.sh`, and the one-line bootstraps |
| `scripts/studio.mjs` | `fetch` · `configure` · `doctor` · `new` · `new3d` |
| `.claude/skills` · `.agents/skills` | The 16 studio roles (6 creative, 10 production) |
| `.claude/agents` | Creative helpers that work side by side (researcher, film-eye) |
| `templates/creative` | Vision, research, sources, client questions, directions, story |
| `engines/` | Font kit, Remotion engine; pinned libraries and skills are downloaded here |
| `documentation/` | Workflow, MCP servers, troubleshooting, commands, rendering on another PC |

## Updating
Each release is a git tag (`v2.0.0`, …) with its own lock. To upgrade, install the new release next to the old one and move your `projects/`, `assets/`, `exports/` and `blender/` across (see `SETUP.md`). Your projects carry their own copies of the libraries, so they keep rendering identically.

## Licence
Studio files: MIT (see [LICENSE](LICENSE)). Third-party tools and libraries keep their own licences ([THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)); GSAP and Three.js are downloaded from npm at install, not redistributed here.
