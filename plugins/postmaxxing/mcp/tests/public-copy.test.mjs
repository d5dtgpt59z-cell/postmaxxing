import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const mcpRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(mcpRoot, "../../..");

const copyFiles = [
  "README.md",
  "PRIVACY.md",
  "plugins/postmaxxing/.codex-plugin/plugin.json",
  "plugins/postmaxxing/skills/postmaxxing/SKILL.md",
  "plugins/postmaxxing/skills/postmaxxing/agents/openai.yaml",
  "plugins/postmaxxing/mcp/public/widget.html",
  "plugins/postmaxxing/mcp/src/server.mjs",
];

const sourceFiles = [
  ...copyFiles,
  "plugins/postmaxxing/mcp/src/core.mjs",
];

const read = (relativePath) => readFileSync(path.join(repoRoot, relativePath), "utf8");

test("public copy matches the current Codex-plugin positioning", () => {
  const combined = sourceFiles.map(read).join("\n");
  for (const retired of ["jes" + "ter", "her" + "mes", "scope" + " creep"]) {
    assert.doesNotMatch(combined, new RegExp(retired, "i"));
  }
  const copy = copyFiles.map(read).join("\n");
  assert.doesNotMatch(copy, new RegExp(["does", "not"].join("\\s+"), "i"));
  assert.match(combined, /current, source-backed/i);
  assert.match(combined, /editable memes/i);
  assert.match(combined, /Codex schedule/i);
  assert.match(combined, /ChatGPT/i);
});

test("release versions and widget cache key stay aligned", () => {
  const manifest = JSON.parse(read("plugins/postmaxxing/.codex-plugin/plugin.json"));
  const server = read("plugins/postmaxxing/mcp/src/server.mjs");
  const core = read("plugins/postmaxxing/mcp/src/core.mjs");
  const widget = read("plugins/postmaxxing/mcp/public/widget.html");

  assert.equal(manifest.version, "0.3.0");
  assert.match(server, /version: "0\.3\.0"/);
  assert.match(server, /postmaxxing-workstation-v3\.html/);
  assert.match(core, /POSTMAXXING\/0\.3/);
  assert.match(widget, /version: "0\.3\.0"/);
});
