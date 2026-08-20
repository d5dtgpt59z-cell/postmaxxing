# POSTMAXXING

**Suspiciously effective meme marketing, straight inside Codex.**

POSTMAXXING gives Codex its own unsupervised marketing department. Give it a niche, brand context, or any exact topic. It scans current, source-backed conversations, automatically turns the strongest openings into finished memes, and opens them in a custom workstation where every layer stays editable.

Put the scout on a Codex schedule and ChatGPT can ping your phone when the editable damage is ready.

It's strictly a Codex plugin: no POSTMAXXING SaaS, account, companion app, telemetry, billing, hosted database, or hosted background service. Scheduling and notifications come from Codex and ChatGPT.

[See POSTMAXXING in action.](https://builtbymagnus.com/postmaxxing/)

## What it does

- Scans fresh, source-backed conversations for a brand and niche
- Picks the strongest current opening and automatically builds editable memes
- Runs the full scout-to-workstation loop on a Codex schedule
- Surfaces scheduled-run alerts through ChatGPT notifications
- Pulls the current popular meme-template catalog from Imgflip
- Builds a complete five-meme batch behind the scenes, using five different templates and comedy mechanisms
- Opens a Windows 3.1-inspired editor directly inside Codex
- Lets you edit, move, resize, rotate, and delete every text layer
- Swaps backgrounds without leaving the workstation
- Exports one meme or all five as PNG files
- Requires no POSTMAXXING account, credits, subscription, or API key

Template images load from Imgflip at runtime. They aren't bundled with this repository or claimed as Built by Magnus artwork.

## Install in Codex

Add the public Built by Magnus marketplace, then install POSTMAXXING:

```bash
codex plugin marketplace add d5dtgpt59z-cell/postmaxxing --ref main
codex plugin add postmaxxing@built-by-magnus
```

Start a new Codex task and try the automatic loop:

```text
Use POSTMAXXING to scan current trends for my barbershop and local grooming audience, pick the strongest angle, and open the editable memes.
```

Or give it an exact situation:

```text
Use POSTMAXXING to turn “group chats planning dinner” into finished editable memes.
```

Or put the full loop on a cadence:

```text
Put POSTMAXXING on a weekday schedule and notify me when the editable memes are ready.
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
