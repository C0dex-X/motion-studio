# MCP servers

`node scripts/studio.mjs configure --modules … --agent …` writes these servers for you: `.mcp.json` for Claude Code (project scope; approve them on first start) and `.codex/config.toml` for Codex. Addresses and versions come from `studio.lock.json`. This page is the quick reference.

| Name | Type | Address / command | Module | Costs |
|---|---|---|---|---|
| `blender` | local (stdio) | `uvx --python 3.11 mcp-for-blender==2.3.1` (env `DISABLE_TELEMETRY=true`, `UV_PYTHON_PREFERENCE=only-managed`) | 3D | free |
| `higgsfield` | remote (HTTP) | `https://mcp.higgsfield.ai/mcp` | AI · Higgsfield | credits (paid plan) |
| `higgsfield-bridge` | remote (HTTP) | `https://bridge.higgsfield.ai/mcp` (needs the Higgsfield add-on; Blender 5.1+, the studio uses 5.2 LTS) | AI · Higgsfield | credits |
| `artlist` | remote (HTTP) | `https://mcp.artlist.io/mcp` | AI · Artlist (optional) | AI credits (paid plan) |

**Check:** `node scripts/studio.mjs doctor`. Claude Code: `claude mcp list` and `/mcp` (shows auth state). Codex: `codex mcp list`.
**Expired login** ("Authorization with the MCP server failed"): Claude Code: `/mcp` → server → Authenticate again. claude.ai connectors: Settings → Connectors → disconnect and reconnect. Codex: `codex mcp login <name>`.

## Notes
- **Blender MCP** (ahujasid/mcp-for-blender) is a community project, not by the Blender Foundation. Its socket has no authentication, so keep it on localhost. `execute_blender_code` runs any Python, so save first.
- **Higgsfield:** generations through MCP always use credits ("unlimited" plan access doesn't apply). There's no built-in spending cap, so studio rule 7 (ask before every generation) is the cap. Standard accounts may use inputs and outputs for training.
- **Artlist:** beta. No video-to-video. Rate limit 120 requests/min. Generations can't be cancelled. Videos and voiceovers come back as download links.
