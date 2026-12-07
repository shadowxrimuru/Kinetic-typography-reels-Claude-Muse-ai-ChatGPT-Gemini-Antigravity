// timeline.ts — segment timeline: the single source of truth for length.
//
// A reel is 6 segments (the same 6 beats as the script formula in
// SKILL.md §2). Segments come from segments.json (generated from the
// script text); this file turns them into frame numbers, beat grids and
// the music timeline. Nothing else in the template hard-codes a duration:
// TOTAL_FRAMES is derived here, Root.tsx reads it, and the complete
// edition's audio scripts (templates/audio/timeline.py) read the same JSON.
//
// The 6-part prompt template (SKILL.md §1) maps 1:1 onto segments:
//   Part 1 Teks & pesan  -> which words land in which segment
//   Part 2 Gaya tipografi -> TYPE_SCALE in type.ts (per segment preset)
//   Part 3 Segmen & ritme -> SEGMENTS below
//   Part 4 Layer & transisi -> layer + transition per segment
//   Part 5 Musik & SFX    -> beat grid + punch words
//   Part 6 Render & QA    -> frames.py / reel_qa.py checks

import { FPS, secToFrame } from './type';

export { FPS };
import segmentsJson from './segments.json';
import wordsJson from './words.json';
import syllablesJson from './syllables.json';
import type { SyllableTiming, WordTiming } from './type';

export interface Segment {
  id: string;
  name: string;
  startFrame: number;
  endFrame: number;
  startWord: number;
  endWord: number;
  /** WebGL layer id: 'dust' | 'silk' | 'ring'. */
  layer: 'dust' | 'silk' | 'ring';
  /** Transition into this segment: 'morph' | 'slide' | 'split' | 'zoom'. */
  transition: 'morph' | 'slide' | 'split' | 'zoom';
  bpm: number;
}

export const SEGMENTS: Segment[] = segmentsJson as Segment[];
export const WORDS: WordTiming[] = wordsJson as WordTiming[];
export const SYLLABLES: SyllableTiming[] = syllablesJson as SyllableTiming[];

/** Total frames of the reel, derived from the last word end. */
export const TOTAL_FRAMES: number =
  Math.max(...SEGMENTS.map((s) => s.endFrame));

/** Duration in seconds, derived (never hard-coded). */
export const TOTAL_SECONDS: number = TOTAL_FRAMES / FPS;

/** Segment active at a frame, or the last segment past the end. */
export function segmentAt(frame: number): Segment {
  for (const s of SEGMENTS) {
    if (frame >= s.startFrame && frame < s.endFrame) return s;
  }
  return SEGMENTS[SEGMENTS.length - 1];
}

/** Words visible at a frame: the words whose spoken window covers it,
 *  plus the previous word for 6 frames of hold (kinetic text never
 *  vanishes the instant a word ends — it holds, then the next line
 *  takes over). */
export function wordsAtFrame(frame: number): WordTiming[] {
  const time = frame / FPS;
  // A word stays visible 6 frames past its spoken end (hold), then the
  // next line takes over.
  return WORDS.filter((w) => time >= w.start && time < w.end + 6 / FPS);
}

/** Beat grid for a segment: beat times in seconds at its BPM, starting
 *  at the segment start. The music (complete edition:
 *  templates/audio/music.py) and the punch SFX (sfx_gen.py) both read
 *  this grid — the music is made FROM the same timeline as the picture,
 *  never composed separately. */
export function beatGrid(segment: Segment): number[] {
  const start = segment.startFrame / FPS;
  const end = segment.endFrame / FPS;
  const step = 60 / segment.bpm;
  const beats: number[] = [];
  for (let t = start; t < end; t += step) beats.push(Number(t.toFixed(3)));
  return beats;
}

/** Punch times: start times of punch words (the words the voice leans
 *  on). A pop/thump SFX and a scale pop land exactly on these. */
export function punchTimes(): number[] {
  return WORDS.filter((w) => w.punch).map((w) => w.start);
}

/** Frame of the first punch inside a segment (for the transition hit). */
export function firstPunchFrame(segment: Segment): number {
  const w = WORDS.slice(segment.startWord, segment.endWord + 1).find(
    (x) => x.punch,
  );
  return w ? secToFrame(w.start) : segment.startFrame;
}
