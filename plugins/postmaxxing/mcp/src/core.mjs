import { randomUUID } from "node:crypto";

export const MECHANISMS = [
  "recognizable self-own",
  "escalation",
  "reversal",
  "hypocrisy or denial",
  "absurdly specific consequence",
];

export const FALLBACK_TEMPLATES = [
  { id: "181913649", name: "Drake Hotline Bling", url: "https://i.imgflip.com/30b1gx.jpg", width: 1200, height: 1200, box_count: 2 },
  { id: "87743020", name: "Two Buttons", url: "https://i.imgflip.com/1g8my4.jpg", width: 600, height: 908, box_count: 3 },
  { id: "112126428", name: "Distracted Boyfriend", url: "https://i.imgflip.com/1ur9b0.jpg", width: 1200, height: 800, box_count: 3 },
  { id: "124822590", name: "Left Exit 12 Off Ramp", url: "https://i.imgflip.com/22bdq6.jpg", width: 804, height: 767, box_count: 3 },
  { id: "252600902", name: "Always Has Been", url: "https://i.imgflip.com/46e43q.png", width: 960, height: 540, box_count: 2 },
  { id: "322841258", name: "Anakin Padme 4 Panel", url: "https://i.imgflip.com/5c7lwq.png", width: 768, height: 768, box_count: 3 },
  { id: "131087935", name: "Running Away Balloon", url: "https://i.imgflip.com/261o3j.jpg", width: 761, height: 1024, box_count: 5 },
  { id: "61579", name: "One Does Not Simply", url: "https://i.imgflip.com/1bij.jpg", width: 568, height: 335, box_count: 2 },
  { id: "129242436", name: "Change My Mind", url: "https://i.imgflip.com/24y43o.jpg", width: 482, height: 361, box_count: 2 },
  { id: "93895088", name: "Expanding Brain", url: "https://i.imgflip.com/1jwhww.jpg", width: 857, height: 1202, box_count: 4 },
  { id: "217743513", name: "UNO Draw 25 Cards", url: "https://i.imgflip.com/3lmzyx.jpg", width: 500, height: 494, box_count: 2 },
  { id: "1035805", name: "Boardroom Meeting Suggestion", url: "https://i.imgflip.com/m78d.jpg", width: 500, height: 649, box_count: 4 },
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function sanitizeTemplate(template) {
  return {
    id: String(template.id),
    name: String(template.name),
    url: String(template.url),
    width: Number(template.width) || 1000,
    height: Number(template.height) || 1000,
    box_count: clamp(Number(template.box_count) || 2, 1, 8),
  };
}

export async function fetchTemplates(fetchImpl = fetch) {
  try {
    const response = await fetchImpl("https://api.imgflip.com/get_memes", {
      headers: { "user-agent": "POSTMAXXING/0.3 (+https://builtbymagnus.com/postmaxxing/)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Imgflip returned ${response.status}`);
    const payload = await response.json();
    const memes = payload?.success && Array.isArray(payload?.data?.memes) ? payload.data.memes : [];
    if (memes.length < 5) throw new Error("Imgflip returned too few templates");
    return { templates: memes.slice(0, 100).map(sanitizeTemplate), source: "Imgflip popular templates", live: true };
  } catch (error) {
    return {
      templates: FALLBACK_TEMPLATES.map(sanitizeTemplate),
      source: "Bundled Imgflip fallback catalog",
      live: false,
      warning: error instanceof Error ? error.message : String(error),
    };
  }
}

function genericLayout(index, count) {
  if (count === 1) return { x: 0.06, y: 0.72, width: 0.88, height: 0.22 };
  if (count === 2) return index === 0
    ? { x: 0.04, y: 0.04, width: 0.92, height: 0.22 }
    : { x: 0.04, y: 0.74, width: 0.92, height: 0.22 };
  const columns = count > 4 ? 2 : 1;
  const rows = Math.ceil(count / columns);
  const column = index % columns;
  const row = Math.floor(index / columns);
  return {
    x: columns === 1 ? 0.04 : 0.03 + column * 0.5,
    y: 0.03 + row * (0.92 / rows),
    width: columns === 1 ? 0.92 : 0.45,
    height: 0.82 / rows,
  };
}

function knownLayout(templateName, index, count) {
  const name = templateName.toLowerCase();
  if (name.includes("drake hotline")) {
    return index === 0
      ? { x: 0.54, y: 0.04, width: 0.42, height: 0.4 }
      : { x: 0.54, y: 0.54, width: 0.42, height: 0.4 };
  }
  if (name.includes("distracted boyfriend")) {
    return [
      { x: 0.02, y: 0.48, width: 0.31, height: 0.25 },
      { x: 0.35, y: 0.47, width: 0.3, height: 0.25 },
      { x: 0.68, y: 0.45, width: 0.3, height: 0.25 },
    ][index] || genericLayout(index, count);
  }
  if (name.includes("two buttons")) {
    return [
      { x: 0.02, y: 0.06, width: 0.46, height: 0.19, rotation: -8 },
      { x: 0.5, y: 0.04, width: 0.46, height: 0.19, rotation: 8 },
      { x: 0.08, y: 0.72, width: 0.84, height: 0.2 },
    ][index] || genericLayout(index, count);
  }
  if (name.includes("left exit")) {
    return [
      { x: 0.02, y: 0.04, width: 0.4, height: 0.2 },
      { x: 0.52, y: 0.05, width: 0.45, height: 0.2 },
      { x: 0.34, y: 0.68, width: 0.55, height: 0.2 },
    ][index] || genericLayout(index, count);
  }
  if (name.includes("expanding brain")) {
    return { x: 0.03, y: 0.02 + index * 0.245, width: 0.46, height: 0.2 };
  }
  if (name.includes("anakin padme")) {
    return [
      { x: 0.02, y: 0.02, width: 0.46, height: 0.18 },
      { x: 0.52, y: 0.52, width: 0.46, height: 0.18 },
      { x: 0.52, y: 0.77, width: 0.46, height: 0.18 },
    ][index] || genericLayout(index, count);
  }
  if (name.includes("change my mind")) {
    return index === 0
      ? { x: 0.24, y: 0.58, width: 0.5, height: 0.24, rotation: -3 }
      : { x: 0.04, y: 0.04, width: 0.92, height: 0.16 };
  }
  return genericLayout(index, count);
}

export function makeTextLayers(template, texts, memeId) {
  return texts.map((text, index) => {
    const layout = knownLayout(template.name, index, texts.length);
    return {
      id: `${memeId}-text-${index + 1}`,
      text: String(text).trim(),
      x: layout.x,
      y: layout.y,
      width: layout.width,
      height: layout.height,
      fontSize: texts.length > 3 ? 0.044 : 0.056,
      rotation: layout.rotation || 0,
      align: "center",
    };
  });
}

export function validateDraft(topic, memes) {
  const errors = [];
  if (typeof topic !== "string" || !topic.trim()) errors.push("topic is required");
  if (!Array.isArray(memes) || memes.length !== 5) errors.push("exactly five memes are required");
  if (!Array.isArray(memes)) return errors;
  const templates = new Set();
  const mechanisms = new Set();
  memes.forEach((meme, index) => {
    const label = `meme ${index + 1}`;
    if (!meme || typeof meme !== "object") return errors.push(`${label} is invalid`);
    if (!String(meme.title || "").trim()) errors.push(`${label} needs a title`);
    if (!String(meme.templateId || "").trim()) errors.push(`${label} needs a templateId`);
    if (!MECHANISMS.includes(meme.mechanism)) errors.push(`${label} has an invalid mechanism`);
    if (!Array.isArray(meme.texts) || meme.texts.length < 1 || meme.texts.some((text) => !String(text).trim())) {
      errors.push(`${label} needs visible text in every slot`);
    }
    templates.add(String(meme.templateId || ""));
    mechanisms.add(meme.mechanism);
  });
  if (templates.size !== 5) errors.push("the five memes need five different templates");
  if (mechanisms.size !== 5) errors.push("the five memes need five different comedy mechanisms");
  return errors;
}

export function hydrateBatch(topic, drafts, catalog, sessionId = randomUUID()) {
  const errors = validateDraft(topic, drafts);
  if (errors.length) throw new Error(errors.join("; "));
  const byId = new Map(catalog.map((template) => [String(template.id), sanitizeTemplate(template)]));
  const memes = drafts.map((draft, index) => {
    const template = byId.get(String(draft.templateId));
    if (!template) throw new Error(`meme ${index + 1} uses a template outside the current catalog`);
    const id = String(draft.id || `meme-${index + 1}`);
    return {
      id,
      title: String(draft.title).trim(),
      mechanism: draft.mechanism,
      template,
      textLayers: makeTextLayers(template, draft.texts, id),
      caption: String(draft.caption || "").trim(),
    };
  });
  return {
    version: 2,
    sessionId,
    topic: topic.trim(),
    updatedAt: new Date().toISOString(),
    memes,
  };
}

export function compactCatalog(templates, limit = 40) {
  return templates.slice(0, limit).map(({ id, name, url, width, height, box_count }) => ({
    id, name, url, width, height, box_count,
  }));
}
