#!/usr/bin/env python3
"""Generate the playable alternative Spider Castle route for dev preset 2."""
from __future__ import annotations

import json
from pathlib import Path

from generate_layout import build_layout

SEED_PRESET_2 = 8042027
OUTPUT = Path(__file__).resolve().parents[2] / "assets" / "levels" / "spider-castle" / "generated" / "dungeon-layout-preset2.json"


def main() -> None:
    layout = build_layout(SEED_PRESET_2)
    layout["preset"] = {
        "id": 2,
        "name": "Паучий замок — альтернативная петля",
        "description": "Детерминированный вариант с альтернативными связями комнат, лестницами, лифтом и двумя открываемыми шорткатами.",
    }
    # Keep the east upper-floor room's spawn clear: the rail line sits beyond the open x=126 corridor.
    for stair in layout["staircases"]:
        if stair["id"] == "stair_3":
            stair["x"] = 126.0
    OUTPUT.write_text(json.dumps(layout, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUTPUT} (seed {SEED_PRESET_2})")


if __name__ == "__main__":
    main()
