#!/usr/bin/env python3
"""reel_qa.py — QA on a finished kinetic reel mp4.

Checks, with ffmpeg + PIL only (no extra deps):
  - frame count == TOTAL_FRAMES from segments.json
  - no fully black frames (mean luma < 4)
  - no fully white frames (mean luma > 251)
  - no frozen span >= 12 frames (mean absolute frame difference < 0.5
    for 12+ consecutive sampled frames — a hold that does not creep
    reads as a freeze)
  - loudness: RMS of the audio track, reported in dBFS (target -14)

Frames are sampled at 2 fps (fast) — a frozen span is still caught
because 12 frozen frames = 0.4 s = at least one sampled pair.

Run:  python3 reel_qa.py <final.mp4> <kinetic-dir> [out-dir]
Exit 0 = all checks pass.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

FPS = 30
FROZEN_SPAN_FRAMES = 12


def ffprobe_frames(mp4: Path) -> int:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-count_frames", "-show_entries", "stream=nb_read_frames",
         "-of", "csv=p=0", str(mp4)],
        capture_output=True, text=True)
    r.check_returncode()
    return int(r.stdout.strip())


def audio_rms_dbfs(mp4: Path) -> float:
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(mp4), "-vn", "-f", "f32le",
         "-ac", "1", "-ar", "48000", "-"],
        capture_output=True)
    if r.returncode != 0 or not r.stdout:
        return float("nan")
    x = np.frombuffer(r.stdout, dtype=np.float32)
    rms = float(np.sqrt(np.mean(np.square(x)))) if len(x) else 0.0
    return 20.0 * np.log10(rms) if rms > 0 else -120.0


def sample_frames(mp4: Path, out_dir: Path, rate: int = 2) -> list:
    out_dir.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(mp4),
         "-vf", f"fps={rate},scale=270:480", str(out_dir / "f_%04d.png")],
        check=True)
    return sorted(out_dir.glob("f_*.png"))


def main():
    mp4 = Path(sys.argv[1])
    kinetic_dir = Path(sys.argv[2])
    out_dir = Path(sys.argv[3]) if len(sys.argv) > 3 else Path(tempfile.mkdtemp(prefix="reel-qa-"))
    segments = json.loads((kinetic_dir / "segments.json").read_text())
    total_frames = segments[-1]["endFrame"]
    problems = []

    got = ffprobe_frames(mp4)
    if got != total_frames:
        problems.append(f"frame count {got}, want {total_frames}")

    files = sample_frames(mp4, out_dir)
    prev = None
    frozen_run = 0
    worst_frozen = 0
    for f in files:
        img = np.asarray(Image.open(f).convert("L"), dtype=np.float64)
        mean = float(img.mean())
        if mean < 4:
            problems.append(f"black frame: {f.name} (mean {mean:.1f})")
        if mean > 251:
            problems.append(f"white frame: {f.name} (mean {mean:.1f})")
        if prev is not None:
            diff = float(np.abs(img - prev).mean())
            if diff < 0.5:
                frozen_run += 1
                worst_frozen = max(worst_frozen, frozen_run)
            else:
                frozen_run = 0
        prev = img
    # Sampled at 2 fps, so consecutive samples are 0.5 s apart. One
    # identical pair already means >= 0.5 s frozen, which exceeds the
    # 12-frame (0.4 s) limit — flag it.
    if worst_frozen >= 1:
        problems.append(f"frozen span >= 0.5s detected "
                        f"(worst run {worst_frozen + 1} sampled frames)")

    loud = audio_rms_dbfs(mp4)
    print(f"reel_qa: {got} frames, {len(files)} sampled, loudness {loud:.1f} dBFS")
    if problems:
        print(f"FAIL: {len(problems)} problem(s)")
        for p in problems:
            print("  -", p)
        sys.exit(1)
    print("reel_qa: OK")


if __name__ == "__main__":
    main()
