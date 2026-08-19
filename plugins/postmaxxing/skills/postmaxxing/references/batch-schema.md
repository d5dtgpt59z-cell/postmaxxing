# POSTMAXXING batch schema

Create UTF-8 JSON with this shape:

```json
{
  "project": "POSTMAXXING",
  "topic": "the exact topic",
  "memes": [
    {
      "id": "m01",
      "format_id": "choice-pressure",
      "title": "Short title",
      "mechanism": "recognizable self-own",
      "slots": {
        "option_a": "Visible copy",
        "option_b": "Visible copy",
        "chooser": "Visible copy"
      },
      "caption": ""
    }
  ]
}
```

Requirements:

- `project` is exactly `POSTMAXXING`.
- `topic` is a non-empty string.
- `memes` contains exactly five items for the standard workflow.
- `id`, `format_id`, and `mechanism` are unique across the batch.
- `format_id` and every required slot come from `../../assets/template-registry.json`.
- `mechanism` is one of the five mechanisms required by the skill.
- Slot values are non-empty visible copy and obey `maxWords`.
- `caption` is a string and may be empty.

The validator is authoritative for structural errors. The writer remains responsible for whether the jokes are actually funny.
