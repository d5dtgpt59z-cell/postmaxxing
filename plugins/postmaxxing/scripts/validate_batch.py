#!/usr/bin/env python3
"""Validate a POSTMAXXING batch without external dependencies."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any


MECHANISMS = {
    "recognizable self-own",
    "escalation",
    "reversal",
    "hypocrisy or denial",
    "absurdly specific consequence",
}


def normalized(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", value.lower()).strip()


def word_count(value: str) -> int:
    return len(re.findall(r"\b[\w’'-]+\b", value, flags=re.UNICODE))


def load_json(path: Path) -> Any:
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def validate_batch(data: Any, registry: Any, expected_count: int = 5) -> list[str]:
    errors: list[str] = []
    if not isinstance(data, dict):
        return ["batch must be a JSON object"]
    if data.get("project") != "POSTMAXXING":
        errors.append("project must equal POSTMAXXING")
    topic = data.get("topic")
    if not isinstance(topic, str) or not topic.strip():
        errors.append("topic must be a non-empty string")
    elif len(topic) > 200:
        errors.append("topic must be 200 characters or fewer")

    formats = {
        item.get("id"): item
        for item in registry.get("formats", [])
        if isinstance(item, dict) and isinstance(item.get("id"), str)
    } if isinstance(registry, dict) else {}
    if not formats:
        errors.append("template registry contains no formats")

    memes = data.get("memes")
    if not isinstance(memes, list):
        errors.append("memes must be an array")
        return errors
    if len(memes) != expected_count:
        errors.append(f"memes must contain exactly {expected_count} items")

    seen_ids: set[str] = set()
    seen_formats: set[str] = set()
    seen_mechanisms: set[str] = set()
    for index, meme in enumerate(memes, start=1):
        prefix = f"meme {index}"
        if not isinstance(meme, dict):
            errors.append(f"{prefix} must be an object")
            continue
        meme_id = meme.get("id")
        if not isinstance(meme_id, str) or not meme_id.strip():
            errors.append(f"{prefix}.id must be a non-empty string")
        elif meme_id in seen_ids:
            errors.append(f"{prefix}.id duplicates {meme_id}")
        else:
            seen_ids.add(meme_id)

        format_id = meme.get("format_id")
        if format_id not in formats:
            errors.append(f"{prefix}.format_id is not in the registry")
            continue
        if format_id in seen_formats:
            errors.append(f"{prefix}.format_id duplicates {format_id}")
        seen_formats.add(format_id)

        title = meme.get("title")
        if not isinstance(title, str) or not title.strip():
            errors.append(f"{prefix}.title must be a non-empty string")
        elif len(title) > 80:
            errors.append(f"{prefix}.title must be 80 characters or fewer")

        mechanism = meme.get("mechanism")
        if mechanism not in MECHANISMS:
            errors.append(f"{prefix}.mechanism is not an allowed mechanism")
        elif mechanism in seen_mechanisms:
            errors.append(f"{prefix}.mechanism duplicates {mechanism}")
        else:
            seen_mechanisms.add(mechanism)

        slots = meme.get("slots")
        if not isinstance(slots, dict):
            errors.append(f"{prefix}.slots must be an object")
            continue
        required = formats[format_id].get("slots", [])
        required_ids = {slot.get("id") for slot in required}
        if set(slots) != required_ids:
            missing = sorted(required_ids - set(slots))
            extra = sorted(set(slots) - required_ids)
            if missing:
                errors.append(f"{prefix}.slots is missing: {', '.join(missing)}")
            if extra:
                errors.append(f"{prefix}.slots has unexpected fields: {', '.join(extra)}")
        visible_values: list[str] = []
        for slot in required:
            slot_id = slot.get("id")
            value = slots.get(slot_id)
            if not isinstance(value, str) or not value.strip():
                errors.append(f"{prefix}.slots.{slot_id} must be visible copy")
                continue
            clean = value.strip()
            visible_values.append(normalized(clean))
            if normalized(clean) in {normalized(str(slot_id)), normalized(str(slot.get('label', '')))}:
                errors.append(f"{prefix}.slots.{slot_id} is still a placeholder")
            if word_count(clean) > int(slot.get("maxWords", 12)):
                errors.append(f"{prefix}.slots.{slot_id} exceeds maxWords")
        if len(visible_values) != len(set(visible_values)):
            errors.append(f"{prefix} repeats visible slot copy")

        caption = meme.get("caption", "")
        if not isinstance(caption, str):
            errors.append(f"{prefix}.caption must be a string")
        elif len(caption) > 280:
            errors.append(f"{prefix}.caption must be 280 characters or fewer")

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("batch", type=Path)
    parser.add_argument("--registry", type=Path, default=Path(__file__).resolve().parents[1] / "assets" / "template-registry.json")
    parser.add_argument("--expected-count", type=int, default=5)
    args = parser.parse_args()
    try:
        errors = validate_batch(load_json(args.batch), load_json(args.registry), args.expected_count)
    except (OSError, json.JSONDecodeError) as error:
        print(f"POSTMAXXING VALIDATION FAILED\n- {error}", file=sys.stderr)
        return 2
    if errors:
        print("POSTMAXXING VALIDATION FAILED", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        return 1
    print(f"POSTMAXXING VALIDATION PASSED // {args.expected_count} MEMES")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
