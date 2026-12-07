#!/usr/bin/env python3
"""shots.py — segment/shot table for a kinetic reel.

Prints one line per segment (the "shots" of a kinetic reel are its
segments): frames, duration, words, layer, transition, BPM, beats.
Also prints the totals the SKILL.md pipeline checks against
(words/s, frames, punch count).

Run:  python3 shots.py <kinetic-dir>
"""
import json
import sys
from pathlib import Path

FPS = 30


def main():
    kinetic_dir = Path(sys.argv[1])
    words = json.loads((kinetic_dir / "words.json").read_text())
    segments = json.loads((kinetic_dir / "segments.json").read_text())
    total_frames = segments[-1]["endFrame"]
    total_s = total_frames / FPS
    print(f"{'seg':11s} {'frames':>11s} {'dur':>6s} {'words':>5s} "
          f"{'layer':>5s} {'trans':>6s} {'bpm':>4s} {'beats':>5s}")
    for seg in segments:
        frames = seg["endFrame"] - seg["startFrame"]
        n_words = seg["endWord"] - seg["startWord"] + 1
        beats = int((seg["endFrame"] - seg["startFrame"]) / FPS / (60 / seg["bpm"]))
        print(f"{seg['id']:11s} {seg['startFrame']:5d}-{seg['endFrame']:<5d} "
              f"{frames / FPS:5.1f}s {n_words:5d} {seg['layer']:>5s} "
              f"{seg['transition']:>6s} {seg['bpm']:4d} {beats:5d}")
    punches = sum(1 for w in words if w["punch"])
    print(f"total: {total_frames} frames, {total_s:.1f}s, {len(words)} words, "
          f"{len(words) / total_s:.2f} words/s, {punches} punch words")


if __name__ == "__main__":
    main()
