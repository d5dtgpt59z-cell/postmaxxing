#!/usr/bin/env python3
"""Render a validated POSTMAXXING batch as editable, original SVG cards."""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
import textwrap
from pathlib import Path

from validate_batch import load_json, validate_batch


PLUGIN_ROOT = Path(__file__).resolve().parents[1]
REGISTRY_PATH = PLUGIN_ROOT / "assets" / "template-registry.json"
WIDTH = 1080
HEIGHT = 1080


def slug(value: str) -> str:
    result = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return result[:64] or "meme"


def lines(value: str, width: int) -> list[str]:
    return textwrap.wrap(value.upper(), width=width, break_long_words=False, break_on_hyphens=False) or [""]


def text_block(value: str, x: int, y: int, width: int, height: int, color: str = "#FFF7D6") -> str:
    line_width = max(12, int(width / 28))
    wrapped = lines(value, line_width)
    font_size = max(26, min(58, int(height / max(2.1, len(wrapped) * 1.25))))
    line_height = int(font_size * 1.14)
    total = line_height * len(wrapped)
    start_y = y + max(font_size, int((height - total) / 2 + font_size))
    spans = []
    for index, line in enumerate(wrapped):
        spans.append(f'<tspan x="{x + width // 2}" y="{start_y + index * line_height}">{html.escape(line)}</tspan>')
    return (
        f'<text text-anchor="middle" font-family="Impact, Arial Black, sans-serif" '
        f'font-size="{font_size}" fill="{color}" stroke="#050505" stroke-width="3" paint-order="stroke">'
        + "".join(spans)
        + "</text>"
    )


def panel(label: str, value: str, x: int, y: int, width: int, height: int, accent: str) -> str:
    return "".join([
        f'<rect x="{x}" y="{y}" width="{width}" height="{height}" fill="#10265F" stroke="#F7EBC8" stroke-width="6"/>',
        f'<rect x="{x + 10}" y="{y + 10}" width="{width - 20}" height="34" fill="{accent}"/>',
        f'<text x="{x + 24}" y="{y + 35}" font-family="Courier New, monospace" font-size="22" font-weight="700" fill="#FFFFFF">{html.escape(label.upper())}</text>',
        text_block(value, x + 18, y + 48, width - 36, height - 60),
        f'<rect x="{x - 7}" y="{y - 7}" width="14" height="14" fill="#FFFFFF" stroke="#050505" stroke-width="2"/>',
        f'<rect x="{x + width - 7}" y="{y + height - 7}" width="14" height="14" fill="#FFFFFF" stroke="#050505" stroke-width="2"/>'
    ])


def panel_layout(count: int) -> list[tuple[int, int, int, int]]:
    if count == 1:
        return [(70, 225, 940, 650)]
    if count == 2:
        return [(70, 225, 455, 650), (555, 225, 455, 650)]
    if count == 3:
        return [(70, 225, 455, 300), (555, 225, 455, 300), (70, 555, 940, 320)]
    return [(70, 225, 455, 300), (555, 225, 455, 300), (70, 555, 455, 320), (555, 555, 455, 320)]


def render_svg(topic: str, meme: dict, format_item: dict) -> str:
    slots = format_item["slots"]
    positions = panel_layout(len(slots))
    accents = ["#2252D0", "#D92B3A", "#138F53", "#D29B19"]
    cards = []
    for index, slot in enumerate(slots):
        x, y, width, height = positions[index]
        cards.append(panel(slot["label"], meme["slots"][slot["id"]], x, y, width, height, accents[index % len(accents)]))
    caption = meme.get("caption", "").strip()
    caption_svg = ""
    if caption:
        caption_svg = f'<text x="540" y="966" text-anchor="middle" font-family="Courier New, monospace" font-size="24" fill="#FFF7D6">{html.escape(caption)}</text>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}" viewBox="0 0 {WIDTH} {HEIGHT}">
  <rect width="1080" height="1080" fill="#06143A"/>
  <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 3.5H4" stroke="#FFFFFF" stroke-opacity="0.04"/></pattern>
  <rect width="1080" height="1080" fill="url(#scan)"/>
  <rect x="24" y="24" width="1032" height="1032" fill="none" stroke="#245AE0" stroke-width="5"/>
  <rect x="50" y="48" width="980" height="126" fill="#153B9F" stroke="#F7EBC8" stroke-width="6"/>
  <text x="82" y="103" font-family="Impact, Arial Black, sans-serif" font-size="54" fill="#FFF7D6">{html.escape(meme['title'].upper())}</text>
  <text x="84" y="145" font-family="Courier New, monospace" font-size="22" fill="#9FE870">POSTMAXXING // {html.escape(format_item['name'].upper())}</text>
  {''.join(cards)}
  <text x="70" y="926" font-family="Courier New, monospace" font-size="20" fill="#7FA4FF">TOPIC: {html.escape(topic.upper())}</text>
  {caption_svg}
  <rect x="70" y="995" width="940" height="38" fill="#D9D4C2" stroke="#050505" stroke-width="4"/>
  <text x="88" y="1021" font-family="Courier New, monospace" font-size="19" font-weight="700" fill="#050505">{html.escape(meme['mechanism'].upper())} // EDITABLE SVG</text>
</svg>'''


def render_index(topic: str, files: list[tuple[str, str]]) -> str:
    cards = "\n".join(
        f'<a href="{html.escape(filename)}"><img src="{html.escape(filename)}" alt="{html.escape(title)}"><span>{html.escape(title)}</span></a>'
        for filename, title in files
    )
    return f'''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>POSTMAXXING — {html.escape(topic)}</title>
<style>body{{margin:0;background:#06143a;color:#fff7d6;font:700 16px "Courier New",monospace}}main{{max-width:1200px;margin:auto;padding:32px}}h1{{font:64px Impact,sans-serif;margin:0}}p{{color:#9fe870}}section{{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px}}a{{color:inherit;text-decoration:none;background:#153b9f;padding:10px;border:4px outset #d9d4c2}}img{{display:block;width:100%;height:auto}}span{{display:block;padding:10px 4px 2px}}</style>
<main><h1>POSTMAXXING</h1><p>ONE TOPIC IN. FIVE EDITABLE MEMES OUT.</p><h2>{html.escape(topic)}</h2><section>{cards}</section></main>'''


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("batch", type=Path)
    parser.add_argument("--out-dir", type=Path, required=True)
    args = parser.parse_args()
    try:
        data = load_json(args.batch)
        registry = load_json(REGISTRY_PATH)
    except (OSError, json.JSONDecodeError) as error:
        print(f"POSTMAXXING RENDER FAILED // {error}", file=sys.stderr)
        return 2
    errors = validate_batch(data, registry, 5)
    if errors:
        print("POSTMAXXING RENDER REFUSED INVALID BATCH", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        return 1
    args.out_dir.mkdir(parents=True, exist_ok=True)
    formats = {item["id"]: item for item in registry["formats"]}
    rendered: list[tuple[str, str]] = []
    for index, meme in enumerate(data["memes"], start=1):
        filename = f"{index:02d}-{slug(meme['title'])}.svg"
        (args.out_dir / filename).write_text(render_svg(data["topic"], meme, formats[meme["format_id"]]), encoding="utf-8")
        rendered.append((filename, meme["title"]))
    (args.out_dir / "index.html").write_text(render_index(data["topic"], rendered), encoding="utf-8")
    print(f"POSTMAXXING RENDERED // {len(rendered)} SVG MEMES // {args.out_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
