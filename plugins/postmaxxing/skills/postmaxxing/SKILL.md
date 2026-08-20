---
name: postmaxxing
description: Scan current source-backed conversations for a brand or niche, turn the strongest angle or any exact topic into finished editable memes, and open them in the POSTMAXXING Codex workstation. Use for POSTMAXXING, meme batches, scheduled meme scouting, an unsupervised marketing department, a court-appointed edgelord redditor, or funny social concepts; skip meme-history explanations and unrelated image editing.
---

# POSTMAXXING

Deliver one outcome: **current attention in, finished editable meme output out**.

The user-facing promise is the full loop: scan what matters now, surface the opportunity, build the meme batch automatically, and keep every layer editable. Exactly five remains the internal batch and quality contract rather than the marketing headline.

## Required visual workflow

For every new batch:

1. Call `postmaxxing_open` with the user's topic. Use the current template catalog returned by the tool.
2. Privately derive concrete observations and write exactly five complete jokes.
3. Choose five different template IDs whose visual grammar completes each joke.
4. Use each of these comedy mechanisms exactly once:
   - recognizable self-own
   - escalation
   - reversal
   - hypocrisy or denial
   - absurdly specific consequence
5. Call `postmaxxing_load_batch` with the session ID, topic, and five finished memes.
6. Let the custom workstation be the primary result. Briefly tell the user their five editable memes are open; don't bury the visual result under a second text-only batch.

The load tool rejects repeated templates, repeated mechanisms, blank text, and batches that aren't exactly five memes.

## Write the jokes

Every selected observation needs a recognizable person, desire, contradiction or self-own, and an observable detail. Don't expose the planning.

For each meme:

- Match the joke to the template's real visual meaning, not merely its box count.
- Supply every visible text beat in reading order through the `texts` array.
- Keep each text beat short enough to read on the image.
- Prefer quoted behavior, objects, timestamps, quantities, excuses, and consequences.
- Put the turn or funniest word as late as the template permits.
- Keep the premise, target behavior, wording, template, and mechanism distinct from the other four.
- Leave the caption empty unless it adds a separate second joke.

Reject output that merely inserts the topic into a stock phrase, explains itself, reads like an advertisement, repeats a beat, uses placeholder copy, or relies on random specificity without recognizable truth.

Brand context is optional evidence, not an obligation to mention the brand. Roast behavior and decisions by default. Follow the user's requested tone while respecting ordinary safety limits.

## Template semantics

Use template names and preview images from `postmaxxing_open`. Familiar examples:

- Drake Hotline Bling: rejected behavior, then revealing preference.
- Two Buttons: two competing choices plus the sweating decision-maker.
- Distracted Boyfriend: current commitment, tempted person, tempting distraction.
- Left Exit 12 Off Ramp: stated plan, impulsive exit, person making the swerve.
- Expanding Brain: four escalating approaches.
- Anakin Padme 4 Panel: confident premise, reassurance, silence, dawning concern.
- Change My Mind: one provocative claim on the sign; optional short setup above.
- UNO Draw 25 Cards: do the reasonable action or accept an absurd consequence.

Choose other current templates when their preview makes the joke's reading order clear.

## Current or trending requests

The template catalog is refreshed from Imgflip's popular-template feed. When the user also asks for current events, fresh claims, sourced context, or a specific trend, browse for current source records before writing. Cite those records in the conversational handoff; don't copy post text or pretend an unsupported trend exists.

## Fresh topic scout

When the user asks for current meme topics, niche ideas, brand-relevant opportunities, an unsupervised marketing department, a court-appointed edgelord redditor, or work on a cadence:

1. Identify the usable brand context and niche from the current request or conversation. A clear niche is enough to scout; don't invent or require a brand name when none was supplied. Ask only when the available context is too vague to search responsibly.
2. Call `postmaxxing_open` with the available brand and niche context before scouting.
3. Browse current source records relevant to that niche. When the request is about what people are talking about, prioritize recent discussion and conversation records. Otherwise consider recent events, releases, seasonal moments, recurring customer behavior, and live cultural tension with a recognizable meme angle.
4. Reject generic evergreen content prompts, SEO headlines, unsupported “trends,” and topics with no timely reason to exist.
5. Create 5–8 distinct opportunities. Each needs:
   - a short title
   - the exact memeable observation or scenario
   - a plain-language reason it matters now
   - one direct supporting source title, URL, and date when available
6. If the user expressly asks for ideas only, call `postmaxxing_load_topics` to open the source-backed fresh-topic inbox and stop there.
7. Otherwise choose the strongest current opening, run the normal five-meme workflow on that exact angle, and open the editable workstation. Keep the selected opportunity's source visible in the handoff.

If the user asks to receive this work repeatedly and Codex automation tools are available, create the requested schedule around the full scan → strongest current opening → editable batch workflow. Resolve the exact run time and timezone before creation; ask only when the request, current context, and automation defaults leave them unclear. Preserve scout-only delivery only when the user expressly asks for ideas without generation. Don't claim recurring delivery until the automation is actually created, and never recycle an old static list.

Codex owns the schedule. ChatGPT owns notification delivery through the user's configured channels. Verify a phone-capable ChatGPT notification channel before promising a phone alert; otherwise say delivery depends on the user's notification settings. POSTMAXXING itself never claims it paired with a phone or sent a push notification.

## Editing and export

The custom workstation owns visual editing:

- Click one of the five memes in the tray.
- Edit every text layer in the control deck.
- Drag text directly on the image.
- Resize from the white corner and rotate with the slider.
- Swap the background to another current template.
- Export the selected meme or all five as PNG files.
- Open the fresh-topic inbox and turn any current niche opportunity into the next five-meme batch.

Widget edits stay in the active POSTMAXXING session through `postmaxxing_save_batch`.

## Headless fallback

If the MCP tools or UI resource are unavailable, return exactly five complete memes inline and say the visual workstation couldn't open in this Codex surface. Keep the same five-template and five-mechanism contract. For a scheduled run, report that editable delivery is incomplete instead of sending a ready alert. Don't fall back to generic graphic cards while claiming they're actual meme templates.

## Boundaries

- Don't require or request an API key.
- Don't read or package personal profiles, credentials, private brand files, or unrelated workspace data.
- Don't claim third-party template ownership. Template images load from Imgflip and aren't bundled in the plugin.
- Don't post, message, upload, publish, or buy ads unless the user separately authorizes that action.
- Don't claim PNG export succeeded until the user triggers the workstation export.
