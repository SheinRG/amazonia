#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
The blue-morpho photo is a museum specimen on a white background, which reads
as a harsh white block in the dark UI. This replaces the near-white background
with the site's dark surface tone so the butterfly "floats", matching the other
habitat photos. Saturated blue wings are preserved (only low-saturation, very
bright pixels are treated as background).
"""

from pathlib import Path
from PIL import Image, ImageFilter
import numpy as np

SRC = Path(__file__).resolve().parent.parent / "public" / "images" / "morpho_butterfly.jpg"
BG = (8, 19, 13)  # ~ hsl(152 38% 5%), the site background

img = Image.open(SRC).convert("RGB")
arr = np.asarray(img).astype(np.int16)
r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]

mx = arr.max(axis=2)
mn = arr.min(axis=2)
# background = bright AND nearly grey (low saturation). Blue wings are bright
# but very saturated (high max-min spread), so they're excluded.
is_bg = (mn > 205) & ((mx - mn) < 28)

# feather the mask so edges blend instead of cutting hard
mask = Image.fromarray((is_bg * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(2.5))
bg_layer = Image.new("RGB", img.size, BG)
out = Image.composite(bg_layer, img, mask)

out.save(SRC, "JPEG", quality=88, optimize=True, progressive=True)
print(f"knocked out background -> {SRC.name}  ({SRC.stat().st_size//1024} KB)")
