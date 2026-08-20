import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("serves the workstation, fresh-topic inbox, and five-meme batch over MCP", async () => {
  const client = new Client({ name: "postmaxxing-test", version: "1.0.0" });
  const transport = new StdioClientTransport({ command: "node", args: [path.join(root, "server.bundle.mjs")] });
  await client.connect(transport);
  try {
    const tools = await client.listTools();
    assert.deepEqual(
      tools.tools.map((item) => item.name),
      ["postmaxxing_open", "postmaxxing_load_topics", "postmaxxing_load_batch", "postmaxxing_save_batch"],
    );

    const resources = await client.listResources();
    assert.equal(resources.resources[0].mimeType, "text/html;profile=mcp-app");
    assert.match(resources.resources[0].uri, /postmaxxing-workstation-v3\.html$/);

    const widget = await client.readResource({ uri: resources.resources[0].uri });
    const widgetHtml = widget.contents[0].text;
    assert.match(widgetHtml, /CURRENT TRENDS IN\. EDITABLE MEMES OUT\./);
    assert.match(widgetHtml, /SCOUT \+ MEMEIFY/);
    assert.match(widgetHtml, /Brand \(optional\)/);
    assert.doesNotMatch(widgetHtml, /ADD YOUR BRAND NAME FIRST/);
    assert.match(widgetHtml, /choose the strongest current angle/);

    const opened = await client.callTool({
      name: "postmaxxing_open",
      arguments: { brand: "Magnus", niche: "creative software", refreshTemplates: true },
    });
    const state = opened.structuredContent;
    assert.equal(state.kind, "postmaxxing-workstation");
    assert.ok(state.templates.length >= 5);

    const topics = await client.callTool({
      name: "postmaxxing_load_topics",
      arguments: {
        sessionId: state.sessionId,
        brand: "Magnus",
        niche: "creative software",
        topics: [1, 2, 3].map((number) => ({
          id: `topic-${number}`,
          title: `Fresh angle ${number}`,
          angle: `A current creative-software contradiction ${number}`,
          whyNow: "A source published a relevant current update.",
          sourceTitle: `Current source ${number}`,
          sourceUrl: `https://example.com/source-${number}`,
          sourceDate: "2026-08-20",
        })),
      },
    });
    assert.equal(topics.structuredContent.topicIdeas.length, 3);
    assert.equal(topics.structuredContent.brand, "Magnus");

    const mechanisms = [
      "recognizable self-own",
      "escalation",
      "reversal",
      "hypocrisy or denial",
      "absurdly specific consequence",
    ];
    const memes = state.templates.slice(0, 5).map((template, index) => ({
      id: `meme-${index + 1}`,
      title: `Meme ${index + 1}`,
      mechanism: mechanisms[index],
      templateId: template.id,
      texts: Array.from({ length: Math.min(template.box_count, 3) }, (_, textIndex) => `Beat ${index + 1}.${textIndex + 1}`),
    }));
    const loaded = await client.callTool({
      name: "postmaxxing_load_batch",
      arguments: { sessionId: state.sessionId, topic: "creative software release-day chaos", memes },
    });
    assert.equal(loaded.structuredContent.batch.memes.length, 5);
    assert.equal(new Set(loaded.structuredContent.batch.memes.map((meme) => meme.template.id)).size, 5);
  } finally {
    await client.close();
  }
});
