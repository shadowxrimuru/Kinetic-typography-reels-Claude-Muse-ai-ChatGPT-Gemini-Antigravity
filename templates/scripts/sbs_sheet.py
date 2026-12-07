#!/usr/bin/env python3
"""sbs_sheet.py — side-by-side sheet: our stills vs reference stills.

Builds one contact sheet image: each row is one moment, left = ours,
right = reference, with a label. Send the sheet to a strong verifier
with a <=200-word verdict request (see SKILL.md Look-match loop).

Run:  python3 sbs_sheet.py out.jpg --ours a.png b.png --ref r1.png r2.png
      [--labels "hook" "snap"]
"""
import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def load(path: Path, size):
    img = Image.open(path).convert("RGB")
    img.thumbnail(size)
    canvas = Image.new("RGB", size, (10, 10, 16))
    canvas.paste(img, ((size[0] - img.width) // 2, (size[1] - img.height) // 2))
    return canvas


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--ours", nargs="+", required=True)
    ap.add_argument("--ref", nargs="+", required=True)
    ap.add_argument("--labels", nargs="*", default=[])
    args = ap.parse_args()
    if len(args.ours) != len(args.ref):
        raise SystemExit("--ours and --ref need the same count")
    cell = (540, 960)
    label_h = 46
    sheet = Image.new("RGB", (cell[0] * 2, (cell[1] + label_h) * len(args.ours)), (10, 10, 16))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
    except OSError:
        font = ImageFont.load_default()
    for i, (o, r) in enumerate(zip(args.ours, args.ref)):
        y = i * (cell[1] + label_h)
        label = args.labels[i] if i < len(args.labels) else f"moment {i + 1}"
        draw.text((16, y + 8), f"{label}  —  ours (left) vs ref (right)", fill=(255, 216, 77), font=font)
        sheet.paste(load(Path(o), cell), (0, y + label_h))
        sheet.paste(load(Path(r), cell), (cell[0], y + label_h))
    sheet.save(args.out, quality=88)
    print(f"sbs_sheet: {len(args.ours)} rows -> {args.out}")


if __name__ == "__main__":
    main()
