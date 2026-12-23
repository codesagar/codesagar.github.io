#!/usr/bin/env python3
"""Generate the site's responsive images from the originals in media/.

Writes WebP files at each width, one JPEG fallback for browsers without
WebP, and site/images.json (the
dimensions the page renderer needs for width/height and srcset). Run it after
adding or replacing a photo in media/:

    python3 -m pip install pillow
    python3 scripts/optimize-images.py

The generated files are committed, so the deploy needs only Node.
"""
import json
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "media"
OUT = ROOT / "site" / "assets" / "img"
MANIFEST = ROOT / "site" / "images.json"
WIDTHS = (480, 960, 1440)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*"):
        old.unlink()
    manifest = {}
    for path in sorted(SRC.iterdir()):
        if path.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
            continue
        name = path.stem
        image = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
        widths = sorted({w for w in WIDTHS if w < image.width} | {min(image.width, WIDTHS[-1])})
        entry = {"width": image.width, "height": image.height, "widths": []}
        for width in widths:
            height = round(image.height * width / image.width)
            resized = image if width == image.width else image.resize((width, height), Image.LANCZOS)
            resized.save(OUT / f"{name}-{width}.webp", "WEBP", quality=78, method=6)
            entry["widths"].append(width)
        fallback = max(w for w in entry["widths"] if w <= 960)
        small = image.resize((fallback, round(image.height * fallback / image.width)), Image.LANCZOS)
        small.save(OUT / f"{name}-{fallback}.jpg", "JPEG", quality=80, optimize=True, progressive=True)
        entry["fallback"] = fallback
        manifest[name] = entry
        print(f"{name}: {image.width}x{image.height} -> {entry['widths']}")
    MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n")


if __name__ == "__main__":
    main()
