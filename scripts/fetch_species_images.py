#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fetch correct, freely-licensed lead photos for the mismatched species from
Wikipedia (images live on Wikimedia Commons, CC-BY-SA / public domain).

Six of the project's .jpg images show the wrong animal (two are pandas, one is
a snow monkey, etc). This pulls the real species photo for each and overwrites
the file in public/images/, scaled to ~1200px wide.

Usage:
    py scripts/fetch_species_images.py
    py scripts/fetch_species_images.py toucan macaw
"""

import io
import json
import sys
import urllib.request
from pathlib import Path
from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "images"
UA = "AmazoniaArchive/1.0 (educational project; contact via local use)"
TARGET_W = 1280

# key -> (output filename, Wikipedia article title)
TARGETS = {
    "toucan":   ("toucan.jpg",           "Toco toucan"),
    "anteater": ("anteater.jpg",         "Giant anteater"),
    "morpho":   ("morpho_butterfly.jpg", "Morpho menelaus"),
    "lily":     ("water_lily.jpg",       "Victoria amazonica"),
    "macaw":    ("macaw.jpg",            "Scarlet macaw"),
    "sloth":    ("sloth.jpg",            "Brown-throated sloth"),
}


def get_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def fetch(key, filename, title):
    title_url = title.replace(" ", "_")
    summary = get_json(f"https://en.wikipedia.org/api/rest_v1/page/summary/{title_url}")
    original = summary.get("originalimage") or {}
    thumb = summary.get("thumbnail") or {}
    src = original.get("source") or thumb.get("source")
    if not src:
        print(f"[{key}] no image found for '{title}'")
        return False

    req = urllib.request.Request(src, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as r:
        raw = r.read()

    # Downscale the full-res original locally to a web-friendly JPEG.
    img = Image.open(io.BytesIO(raw))
    if img.mode not in ("RGB", "L"):
        img = img.convert("RGB")
    if img.width > TARGET_W:
        h = round(img.height * TARGET_W / img.width)
        img = img.resize((TARGET_W, h), Image.LANCZOS)
    out = OUT_DIR / filename
    img.save(out, "JPEG", quality=86, optimize=True, progressive=True)
    print(f"[{key}] {title} -> {filename}  {img.width}x{img.height}  {out.stat().st_size//1024} KB")
    return True


def main():
    keys = sys.argv[1:] or list(TARGETS.keys())
    ok = 0
    for key in keys:
        if key not in TARGETS:
            print(f"unknown key: {key}")
            continue
        fn, title = TARGETS[key]
        try:
            if fetch(key, fn, title):
                ok += 1
        except Exception as e:
            print(f"[{key}] ERROR: {e}")
    print(f"\nDone: {ok}/{len(keys)} fetched")


if __name__ == "__main__":
    main()
