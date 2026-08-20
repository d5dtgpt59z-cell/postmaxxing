# POSTMAXXING

**One topic in. Five finished editable memes out.**

POSTMAXXING is a Codex plugin with its own meme scout and visual workstation. Codex can find current, source-backed topic opportunities for your brand and niche, write five distinct jokes against five current meme templates, then open the finished batch for direct text editing, template swaps, and PNG export.

There isn't a separate public Mac or iPhone app. The editor lives inside Codex.

## What it does

- Pulls the current popular meme-template catalog from Imgflip
- Scouts fresh, source-backed topics for a brand and niche
- Turns Codex into a recurring Jester-style meme scout when you put the workflow on a Codex schedule
- Makes exactly five complete memes, not an idea dump
- Uses five different templates and comedy mechanisms
- Opens a Windows 3.1-inspired editor directly inside Codex
- Lets you edit, move, resize, rotate, and delete every text layer
- Swaps backgrounds without leaving the workstation
- Exports one meme or all five as PNG files
- Requires no POSTMAXXING account, credits, or API key

Template images load from Imgflip at runtime. They aren't bundled with this repository or claimed as Built by Magnus artwork.

## Install in Codex

Add the public Built by Magnus marketplace, then install POSTMAXXING:

```bash
codex plugin marketplace add d5dtgpt59z-cell/postmaxxing --ref main
codex plugin add postmaxxing@built-by-magnus
```

Start a new Codex task and try:

```text
Use POSTMAXXING to turn “group chats planning dinner” into five finished editable memes.
```

Or scout before you generate:

```text
Use POSTMAXXING to find fresh meme topics for my barbershop and local men's grooming audience. Load them into the topic inbox.
```

## Repository map

- `plugins/postmaxxing/` — the installable Codex plugin
- `plugins/postmaxxing/mcp/` — the MCP server and embedded workstation UI
- `.agents/plugins/marketplace.json` — the public Built by Magnus marketplace entry
- `PRIVACY.md` — plain-language data behavior
- `SECURITY.md` — safe vulnerability reporting

## Development

```bash
cd plugins/postmaxxing/mcp
npm install
npm test
npm run check
npm run build
```

The built `server.bundle.mjs` is committed so an installed plugin can start without running an npm install.

Built by Magnus LLC.
