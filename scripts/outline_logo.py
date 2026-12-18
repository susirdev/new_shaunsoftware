#!/usr/bin/env python3
"""Outline the text in the supplied Chinese logo so it renders everywhere.

The brand mark from D:\\Dev\\logo\\logo.svg uses Smiley Sans (得意黑) live text.
This converts those two text runs to vector outlines with the official font.
The original mark and the English pixel logos are never modified.

Requires: pip install fonttools brotli
Usage: python scripts/outline_logo.py
"""

from __future__ import annotations

import re
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "src/assets/brand/logo-cn.source.svg"
FONT = ROOT / "public/fonts/SmileySans-Oblique.woff2"
OUTPUT = ROOT / "public/logo-cn.svg"

font = TTFont(FONT)
glyph_set = font.getGlyphSet()
cmap = font.getBestCmap()
units_per_em = font["head"].unitsPerEm


def outline_text(text: str, size: float, x: float, baseline: float, tracking: float) -> str:
    """Return an SVG path using the same pen positions as the source <text>."""
    scale = size / units_per_em
    cursor = x
    pieces: list[str] = []
    for character in text:
        glyph_name = cmap.get(ord(character))
        if glyph_name is None:
            raise ValueError(f"Smiley Sans has no glyph for {character!r}")
        glyph = glyph_set[glyph_name]
        pen = SVGPathPen(glyph_set)
        glyph.draw(TransformPen(pen, (scale, 0, 0, -scale, cursor, baseline)))
        pieces.append(pen.getCommands())
        cursor += glyph.width * scale + tracking
    return " ".join(pieces)


svg = SOURCE.read_text(encoding="utf-8")

runs = [
    # class, text, font-size, x, baseline, letter-spacing (all read from the source SVG)
    ("st20", "银河几何科技", 48.0, 268.9991, 111.5947, 5.0),
    ("st24", "Shaun Software", 14.0, 359.362, 135.5201, 0.0),
]

for css_class, text, size, x, baseline, tracking in runs:
    pattern = re.compile(rf'<text\b[^>]*class="{css_class}[^"]*"[^>]*>{re.escape(text)}</text>')
    if not pattern.search(svg):
        raise SystemExit(f"Could not find source text run: {text}")
    path_data = outline_text(text, size, x, baseline, tracking)
    replacement = f'<path class="{css_class}" d="{path_data}"/>'
    svg = pattern.sub(lambda _: replacement, svg, count=1)

# Drop SVG-only text styles that no longer apply; every other original style stays.
for stale in (".st21{font-family:'SmileySans-Oblique';}", ".st22{font-size:48px;}", ".st23{letter-spacing:5;}", ".st25{font-size:14px;}"):
    svg = svg.replace(stale, "")

# Remove generator comment/XML prolog for a tidy production asset.
svg = re.sub(r"<\?xml[^>]*\?>\s*", "", svg)
svg = re.sub(r"<!-- Generator:.*?-->\s*", "", svg, flags=re.S)
OUTPUT.write_text(svg, encoding="utf-8", newline="\n")
print(f"Wrote {OUTPUT.relative_to(ROOT)} ({OUTPUT.stat().st_size:,} bytes)")
