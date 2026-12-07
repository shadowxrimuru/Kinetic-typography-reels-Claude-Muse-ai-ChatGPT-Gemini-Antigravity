#!/usr/bin/env python3
"""merge.py — merge sandbox passes back into the main template.

One owner per file (see SKILL.md Look-match loop):
  type   -> type.ts
  layers -> layers.ts, post.ts
  motion -> transitions.ts, timeline.ts
  comp   -> Kinetic.tsx

Usage:  python3 merge.py [type,layers,motion,comp]
  Copies ONLY the owner's files from src/sandboxes/<n>/ into the main
  template, after backing the main template up to backup/<name>_<time>/.
  Then run `npx tsc --noEmit` and re-sync every sandbox from main.
"""
import shutil
import sys
import time
from pathlib import Path

OWNERS = {
    "type": ["templates/kinetic/type.ts"],
    "layers": ["templates/kinetic/layers.ts", "templates/kinetic/post.ts"],
    "motion": ["templates/kinetic/transitions.ts", "templates/kinetic/timeline.ts"],
    "comp": ["templates/kinetic/Kinetic.tsx"],
}

SANDBOX = {
    "type": "src/sandboxes/1-type",
    "layers": "src/sandboxes/2-layers",
    "motion": "src/sandboxes/3-motion",
    "comp": "src/sandboxes/4-comp",
}


def main():
    names = sys.argv[1].split(",") if len(sys.argv) > 1 else list(OWNERS)
    pkg = Path(__file__).resolve().parent.parent.parent  # package root
    proj = pkg / "project"  # sandboxes live under project/src/sandboxes/
    stamp = time.strftime("%Y%m%d_%H%M%S")
    backup = pkg / "backup" / f"kinetic_{stamp}"
    for name in names:
        if name not in OWNERS:
            raise SystemExit(f"unknown owner: {name} (want {sorted(OWNERS)})")
        sandbox = proj / SANDBOX[name]
        for rel in OWNERS[name]:
            src = sandbox / rel
            dst = pkg / rel
            if not src.exists():
                print(f"  skip {rel}: no sandbox copy")
                continue
            backup_file = backup / rel
            backup_file.parent.mkdir(parents=True, exist_ok=True)
            if dst.exists():
                shutil.copy2(dst, backup_file)
            shutil.copy2(src, dst)
            print(f"  merged {rel} (backup {backup_file})")
    print(f"merge: backup at {backup}")


if __name__ == "__main__":
    main()
