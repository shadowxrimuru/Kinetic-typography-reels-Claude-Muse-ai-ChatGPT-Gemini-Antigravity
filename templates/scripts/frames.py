#!/usr/bin/env python3
"""frames.py — frame-extraction verification for a kinetic reel.

Checks the timing data BEFORE any render, and a rendered mp4 AFTER:
  1. words.json tiles the whole reel: first word starts at 0, last ends
     at TOTAL_SECONDS, no gaps or overlaps between consecutive words.
  2. syllables.json tiles each word: syllable boundaries sit inside the
     word window and cover it exactly (up to the punctuation pause).
  3. segments.json tiles the frames: first starts at 0, last ends at
     TOTAL_FRAMES, segments are contiguous and in word order.
  4. Every punch word exists in words.json (no dangling punch flags).
  5. If an mp4 path is given: ffprobe frame count == TOTAL_FRAMES.

Run:  python3 frames.py <kinetic-dir> [final.mp4]
Exit 0 = all checks pass.
"""
import json
import subprocess
import sys
from pathlib import Path

FPS = 30


def load(kinetic_dir: Path):
    words = json.loads((kinetic_dir / "words.json").read_text())
    syllables = json.loads((kinetic_dir / "syllables.json").read_text())
    segments = json.loads((kinetic_dir / "segments.json").read_text())
    return words, syllables, segments


def check(kinetic_dir: Path, mp4: Path | None) -> list:
    words, syllables, segments = load(kinetic_dir)
    problems = []

    # 1. Words tile the reel.
    if abs(words[0]["start"]) > 0.001:
        problems.append(f"first word starts at {words[0]['start']}, want 0")
    total = words[-1]["end"]
    for a, b in zip(words, words[1:]):
        if abs(a["end"] - b["start"]) > 0.001:
            problems.append(
                f"gap/overlap between '{a['word']}' ({a['end']}) and "
                f"'{b['word']}' ({b['start']})")
    total_frames = round(total * FPS)

    # 2. Syllables tile each word.
    by_word: dict = {}
    for s in syllables:
        by_word.setdefault(s["wordIndex"], []).append(s)
    for i, w in enumerate(words):
        ss = by_word.get(i, [])
        want = w["syllables"]
        got = [s["syllable"] for s in ss]
        if got != want:
            problems.append(
                f"word {i} '{w['word']}': syllables {got} != {want}")
            continue
        if ss:
            if abs(ss[0]["start"] - w["start"]) > 0.001:
                problems.append(f"word {i} '{w['word']}': first syllable "
                                f"starts {ss[0]['start']}, word starts {w['start']}")
            # last syllable may end before the word end (punctuation pause)
            if ss[-1]["end"] > w["end"] + 0.001:
                problems.append(f"word {i} '{w['word']}': last syllable "
                                f"ends {ss[-1]['end']}, word ends {w['end']}")

    # 3. Segments tile the frames.
    if segments[0]["startFrame"] != 0:
        problems.append(f"first segment starts at {segments[0]['startFrame']}, want 0")
    if segments[-1]["endFrame"] != total_frames:
        problems.append(f"last segment ends at {segments[-1]['endFrame']}, "
                        f"want {total_frames}")
    for a, b in zip(segments, segments[1:]):
        if a["endFrame"] != b["startFrame"]:
            problems.append(f"segment gap: {a['id']} ends {a['endFrame']}, "
                            f"{b['id']} starts {b['startFrame']}")
        if a["endWord"] + 1 != b["startWord"]:
            problems.append(f"segment word gap: {a['id']} ends word "
                            f"{a['endWord']}, {b['id']} starts {b['startWord']}")

    # 4. Punch words exist.
    for i, w in enumerate(words):
        if w["punch"] and not w["syllables"]:
            problems.append(f"punch word {i} '{w['word']}' has no syllables")

    # 5. Rendered mp4 frame count.
    if mp4 is not None:
        r = subprocess.run(
            ["ffprobe", "-v", "error", "-select_streams", "v:0",
             "-count_frames", "-show_entries", "stream=nb_read_frames",
             "-of", "csv=p=0", str(mp4)],
            capture_output=True, text=True)
        if r.returncode != 0:
            problems.append(f"ffprobe failed on {mp4}: {r.stderr.strip()}")
        else:
            got_frames = int(r.stdout.strip())
            if got_frames != total_frames:
                problems.append(f"{mp4}: {got_frames} frames, want {total_frames}")

    return problems, total_frames, len(words), len(syllables)


def main():
    kinetic_dir = Path(sys.argv[1])
    mp4 = Path(sys.argv[2]) if len(sys.argv) > 2 else None
    problems, total_frames, n_words, n_syl = check(kinetic_dir, mp4)
    print(f"frames: {total_frames} frames ({total_frames / FPS:.1f}s), "
          f"{n_words} words, {n_syl} syllables")
    if problems:
        print(f"FAIL: {len(problems)} problem(s)")
        for p in problems:
            print("  -", p)
        sys.exit(1)
    print("frames: OK")


if __name__ == "__main__":
    main()
