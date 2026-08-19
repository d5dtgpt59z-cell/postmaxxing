---
name: postmaxxing
description: Turn any topic or exact scenario into five finished, structurally distinct memes and optionally render original editable SVG assets. Use for POSTMAXXING requests, meme batches, memeifying a topic, or funny social meme concepts; do not use for meme-history explanations or unrelated image editing.
---

# POSTMAXXING

Deliver the product promise: **one topic in, five finished editable memes out**.

## Default outcome

For an ordinary meme request, return exactly five complete memes inline. Each must use a different semantic format and a different comedy mechanism:

1. recognizable self-own
2. escalation
3. reversal
4. hypocrisy or denial
5. absurdly specific consequence

Use the format catalog at `../../assets/template-registry.json`. Treat formats as joke structures, not interchangeable decoration.

## Write the jokes

Privately derive concrete observations before writing. Every selected observation needs a recognizable person, desire, contradiction or self-own, and an observable detail. Do not expose the planning.

For each meme:

- Match the joke to a format whose visual grammar completes the timing.
- Use every required slot exactly once and stay within its `maxWords` value.
- Prefer quoted behavior, objects, timestamps, quantities, excuses, and consequences.
- Put the turn or funniest word as late as the format permits.
- Keep the premise, target behavior, wording, format, and mechanism distinct from the other four.
- Leave the caption empty unless it adds a separate second joke.

Reject output that merely inserts the topic into a stock phrase, explains itself, reads like an advertisement, repeats a beat, uses an empty/placeholder slot, or relies on random specificity without recognizable truth.

Brand context is optional evidence, not an obligation to mention the brand. Roast behavior and decisions by default. Follow the user's requested tone while respecting ordinary safety limits.

## Current or trending requests

Browse only when the user asks for fresh, current, trending, or sourced material. Cite the source records supporting any current claim. Use them as inspiration; do not copy post text or pretend an unsupported trend exists.

## Editable asset mode

When the user asks to render, export, save, or create files:

1. Read [the batch schema](references/batch-schema.md).
2. Create `batch.json` in a sensible workspace output folder.
3. Validate it with:

   `python3 ../../scripts/validate_batch.py /absolute/path/to/batch.json`

4. Fix every reported error; do not bypass validation.
5. Render five original, rights-safe SVG cards with:

   `python3 ../../scripts/render_batch.py /absolute/path/to/batch.json --out-dir /absolute/path/to/output`

6. Return clickable links to `index.html`, `batch.json`, and the five SVG files.

The renderer deliberately uses original graphic layouts rather than bundling third-party meme-template images. If the user supplies an image they have the right to use, follow their requested image-editing workflow instead.

## Boundaries

- Do not require or request an API key.
- Do not read or package personal profiles, credentials, private brand files, or unrelated workspace data.
- Do not post, message, upload, publish, or buy ads unless the user separately authorizes that action.
- Do not claim an SVG was rendered unless the script completed and the files were inspected.
