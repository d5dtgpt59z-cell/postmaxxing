# Privacy

POSTMAXXING is a Codex plugin with an embedded visual workstation.

## What the plugin reads

It uses the topic, scenario, brand, niche, or source material you explicitly provide in the current task. It doesn't ask for a POSTMAXXING account or API key.

## What the plugin writes

The embedded editor keeps its current meme batch in the active MCP server process. PNG exports are created in your browser and downloaded only when you click an export button.

## Network behavior

The MCP server requests Imgflip's public `get_memes` catalog so it can show current template names and image URLs. Your topic and joke text aren't sent to Imgflip by POSTMAXXING. The editor loads the selected template images from `i.imgflip.com`.

The skill asks Codex to browse beyond that template catalog when you request current events, fresh claims, sourced context, a specific trend, or fresh brand-and-niche topic scouting. Topic-inbox items keep their supporting source links visible. Model and browsing data handling remains governed by the Codex environment and services you use.

## Scheduling and phone notifications

POSTMAXXING itself has no hosted background service and never pairs with your phone. When you request a cadence, Codex owns the schedule. When notifications are enabled, ChatGPT owns delivery to your phone or other configured channels.

## What is not collected by Built by Magnus LLC

This plugin has no POSTMAXXING analytics, account system, telemetry endpoint, billing system, hosted database, or hosted background agent.

Last updated: August 20, 2026.
