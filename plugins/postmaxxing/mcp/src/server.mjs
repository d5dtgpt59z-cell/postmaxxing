import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import {
  MECHANISMS,
  compactCatalog,
  fetchTemplates,
  hydrateBatch,
} from "./core.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = existsSync(path.join(__dirname, "public", "widget.html"))
  ? __dirname
  : path.resolve(__dirname, "..");
const WIDGET_URI = "ui://widget/postmaxxing-workstation-v2.html";
const WIDGET_HTML = readFileSync(path.join(ROOT, "public", "widget.html"), "utf8");
const sessions = new Map();
let templateCache = null;
let templateCacheTime = 0;

const MemeDraftSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  title: z.string().trim().min(1).max(100),
  mechanism: z.enum(MECHANISMS),
  templateId: z.string().trim().min(1).max(40),
  texts: z.array(z.string().trim().min(1).max(220)).min(1).max(8),
  caption: z.string().trim().max(280).optional(),
});

const FreshTopicSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  title: z.string().trim().min(1).max(120),
  angle: z.string().trim().min(1).max(300).describe("The exact memeable observation or scenario, written so it can become the next POSTMAXXING topic."),
  whyNow: z.string().trim().min(1).max(300),
  sourceTitle: z.string().trim().min(1).max(200),
  sourceUrl: z.string().url().refine((value) => /^https?:\/\//i.test(value), "sourceUrl needs to use http or https"),
  sourceDate: z.string().trim().max(40).optional(),
});

const TextLayerSchema = z.object({
  id: z.string().trim().min(1).max(120),
  text: z.string().max(500),
  x: z.number().min(-0.25).max(1.25),
  y: z.number().min(-0.25).max(1.25),
  width: z.number().min(0.05).max(1.5),
  height: z.number().min(0.03).max(1.5),
  fontSize: z.number().min(0.01).max(0.25),
  rotation: z.number().min(-360).max(360),
  align: z.enum(["left", "center", "right"]),
});

const TemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.string().url(),
  width: z.number().positive(),
  height: z.number().positive(),
  box_count: z.number().int().positive(),
});

const EditableMemeSchema = z.object({
  id: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(100),
  mechanism: z.enum(MECHANISMS),
  template: TemplateSchema,
  textLayers: z.array(TextLayerSchema).min(1).max(12),
  caption: z.string().max(280),
});

const BatchSchema = z.object({
  version: z.literal(2),
  sessionId: z.string().uuid(),
  topic: z.string().trim().min(1).max(240),
  updatedAt: z.string(),
  memes: z.array(EditableMemeSchema).length(5),
});

async function currentTemplates(force = false) {
  const maxAge = 30 * 60 * 1000;
  if (!force && templateCache && Date.now() - templateCacheTime < maxAge) return templateCache;
  templateCache = await fetchTemplates();
  templateCacheTime = Date.now();
  return templateCache;
}

function workstationResult({ action, sessionId, topic, batch, catalog, brand = "", niche = "", topicIdeas = [] }) {
  const structuredContent = {
    kind: "postmaxxing-workstation",
    version: 2,
    action,
    sessionId,
    topic: topic || batch?.topic || "",
    batch: batch || null,
    templates: compactCatalog(catalog.templates),
    templateSource: catalog.source,
    liveTemplates: catalog.live,
    templateWarning: catalog.warning || null,
    brand,
    niche,
    topicIdeas,
  };
  return {
    content: [{
      type: "text",
      text: batch
        ? `POSTMAXXING loaded five editable image-backed memes for “${batch.topic}”.`
        : topicIdeas.length
          ? `POSTMAXXING loaded ${topicIdeas.length} fresh, source-backed meme topics for ${brand}.`
          : "POSTMAXXING workstation opened with the current meme-template catalog.",
    }],
    structuredContent,
    _meta: {
      "openai/outputTemplate": WIDGET_URI,
      "openai/widgetSessionId": sessionId,
    },
  };
}

const server = new McpServer({
  name: "postmaxxing",
  version: "0.2.0",
});

registerAppResource(
  server,
  "postmaxxing-workstation",
  WIDGET_URI,
  {},
  async () => ({
    contents: [{
      uri: WIDGET_URI,
      mimeType: RESOURCE_MIME_TYPE,
      text: WIDGET_HTML,
      _meta: {
        ui: {
          prefersBorder: false,
          csp: {
            connectDomains: ["https://api.imgflip.com"],
            resourceDomains: ["https://i.imgflip.com", "data:", "blob:"],
          },
        },
        "openai/widgetDescription": "A Windows 3.1-inspired meme workstation with five actual template images, editable text layers, template swapping, and PNG export.",
      },
    }],
  }),
);

registerAppTool(
  server,
  "postmaxxing_open",
  {
    title: "Open POSTMAXXING",
    description: "Open the visual POSTMAXXING workstation and return the current popular meme-template catalog. Call this first for every new topic, then use postmaxxing_load_batch with exactly five finished jokes.",
    inputSchema: {
      topic: z.string().trim().max(240).optional().describe("The topic or exact scenario the user wants memeified."),
      brand: z.string().trim().max(160).optional().describe("Optional brand name for niche-aware fresh-topic scouting."),
      niche: z.string().trim().max(240).optional().describe("Optional brand niche, audience, or market for fresh-topic scouting."),
      refreshTemplates: z.boolean().optional().describe("Refresh the live popular-template catalog instead of using the short cache."),
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: true,
      idempotentHint: false,
    },
    _meta: {
      ui: { resourceUri: WIDGET_URI, visibility: ["model", "app"] },
      "openai/widgetAccessible": true,
      "openai/toolInvocation/invoking": "Opening POSTMAXXING.EXE",
      "openai/toolInvocation/invoked": "POSTMAXXING.EXE ready",
    },
  },
  async ({ topic, brand, niche, refreshTemplates }) => {
    const catalog = await currentTemplates(Boolean(refreshTemplates));
    const sessionId = crypto.randomUUID();
    const session = { sessionId, topic: topic?.trim() || "", brand: brand?.trim() || "", niche: niche?.trim() || "", topicIdeas: [], batch: null, catalog, updatedAt: Date.now() };
    sessions.set(sessionId, session);
    return workstationResult({ action: "open", sessionId, topic, catalog, brand: session.brand, niche: session.niche });
  },
);

registerAppTool(
  server,
  "postmaxxing_load_topics",
  {
    title: "Load fresh meme topics",
    description: "Load current, source-backed meme topic opportunities for a specific brand and niche into the POSTMAXXING fresh-topic inbox. Browse current sources first; every topic needs a direct supporting URL and a clear why-now angle.",
    inputSchema: {
      sessionId: z.string().uuid().describe("The sessionId returned by postmaxxing_open."),
      brand: z.string().trim().min(1).max(160),
      niche: z.string().trim().min(1).max(240),
      topics: z.array(FreshTopicSchema).min(3).max(12),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      openWorldHint: true,
      idempotentHint: true,
    },
    _meta: {
      ui: { resourceUri: WIDGET_URI, visibility: ["model", "app"] },
      "openai/widgetAccessible": true,
      "openai/toolInvocation/invoking": "Loading fresh niche topics",
      "openai/toolInvocation/invoked": "Fresh topic inbox ready",
    },
  },
  async ({ sessionId, brand, niche, topics }) => {
    const existing = sessions.get(sessionId);
    const catalog = existing?.catalog || await currentTemplates();
    const topicIdeas = topics.map((item, index) => ({
      id: item.id || `topic-${index + 1}`,
      title: item.title,
      angle: item.angle,
      whyNow: item.whyNow,
      sourceTitle: item.sourceTitle,
      sourceUrl: item.sourceUrl,
      sourceDate: item.sourceDate || "",
    }));
    const session = { ...(existing || {}), sessionId, brand, niche, topicIdeas, batch: null, catalog, updatedAt: Date.now() };
    sessions.set(sessionId, session);
    return workstationResult({ action: "load_topics", sessionId, catalog, brand, niche, topicIdeas });
  },
);

registerAppTool(
  server,
  "postmaxxing_load_batch",
  {
    title: "Load five memes into POSTMAXXING",
    description: "Hydrate exactly five finished jokes onto five different real meme templates and open them in the editable visual workstation. Use template IDs returned by postmaxxing_open.",
    inputSchema: {
      sessionId: z.string().uuid().describe("The sessionId returned by postmaxxing_open."),
      topic: z.string().trim().min(1).max(240),
      memes: z.array(MemeDraftSchema).length(5).describe("Exactly five finished memes using five distinct template IDs and all five comedy mechanisms once each."),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      openWorldHint: false,
      idempotentHint: true,
    },
    _meta: {
      ui: { resourceUri: WIDGET_URI, visibility: ["model", "app"] },
      "openai/widgetAccessible": true,
      "openai/toolInvocation/invoking": "Loading five finished memes",
      "openai/toolInvocation/invoked": "Five editable memes ready",
    },
  },
  async ({ sessionId, topic, memes }) => {
    const existing = sessions.get(sessionId);
    const catalog = existing?.catalog || await currentTemplates();
    const batch = hydrateBatch(topic, memes, catalog.templates, sessionId);
    const session = { ...(existing || {}), sessionId, topic: batch.topic, batch, catalog, updatedAt: Date.now() };
    sessions.set(sessionId, session);
    return workstationResult({ action: "load_batch", sessionId, batch, catalog, brand: session.brand, niche: session.niche, topicIdeas: session.topicIdeas });
  },
);

registerAppTool(
  server,
  "postmaxxing_save_batch",
  {
    title: "Save POSTMAXXING edits",
    description: "Save the current in-widget POSTMAXXING edit state for this session.",
    inputSchema: {
      sessionId: z.string().uuid(),
      batch: BatchSchema,
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      openWorldHint: false,
      idempotentHint: true,
    },
    _meta: {
      ui: { visibility: ["app"] },
      "openai/widgetAccessible": true,
      "openai/toolInvocation/invoking": "Saving edits",
      "openai/toolInvocation/invoked": "Edits saved",
    },
  },
  async ({ sessionId, batch }) => {
    if (sessionId !== batch.sessionId) throw new Error("sessionId and batch.sessionId need to match");
    const catalog = (sessions.get(sessionId)?.catalog) || await currentTemplates();
    const saved = { ...batch, updatedAt: new Date().toISOString() };
    const existing = sessions.get(sessionId);
    sessions.set(sessionId, { ...(existing || {}), sessionId, topic: saved.topic, batch: saved, catalog, updatedAt: Date.now() });
    return {
      content: [{ type: "text", text: "POSTMAXXING edits saved in this workstation session." }],
      structuredContent: { kind: "postmaxxing-save-receipt", sessionId, updatedAt: saved.updatedAt },
    };
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
