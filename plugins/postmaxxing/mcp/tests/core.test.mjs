import test from "node:test";
import assert from "node:assert/strict";

import {
  FALLBACK_TEMPLATES,
  MECHANISMS,
  fetchTemplates,
  hydrateBatch,
  validateDraft,
} from "../src/core.mjs";

const drafts = FALLBACK_TEMPLATES.slice(0, 5).map((template, index) => ({
  id: `meme-${index + 1}`,
  title: `Meme ${index + 1}`,
  mechanism: MECHANISMS[index],
  templateId: template.id,
  texts: Array.from({ length: Math.min(template.box_count, 3) }, (_, textIndex) => `Joke ${index + 1}.${textIndex + 1}`),
}));

test("hydrates exactly five distinct image-backed memes", () => {
  const batch = hydrateBatch("group chats planning dinner", drafts, FALLBACK_TEMPLATES, "test-session");
  assert.equal(batch.memes.length, 5);
  assert.equal(new Set(batch.memes.map((meme) => meme.template.id)).size, 5);
  assert.match(batch.memes[0].template.url, /^https:\/\/i\.imgflip\.com\//);
  assert.ok(batch.memes.every((meme) => meme.textLayers.every((layer) => layer.text.length > 0)));
});

test("rejects repeated templates and incomplete mechanisms", () => {
  const invalid = structuredClone(drafts);
  invalid[1].templateId = invalid[0].templateId;
  invalid[1].mechanism = invalid[0].mechanism;
  const errors = validateDraft("group chats planning dinner", invalid);
  assert.ok(errors.some((error) => error.includes("five different templates")));
  assert.ok(errors.some((error) => error.includes("five different comedy mechanisms")));
});

test("falls back cleanly when the live template request fails", async () => {
  const result = await fetchTemplates(async () => { throw new Error("offline"); });
  assert.equal(result.live, false);
  assert.ok(result.templates.length >= 5);
  assert.equal(result.source, "Bundled Imgflip fallback catalog");
});
