// type.ts — Indonesian typography system for kinetic reels.
//
// The text layer of every reel is built from three ideas:
//
// 1. SYLLABLES, not words. Indonesian karaoke highlights one syllable at a
//    time (a word lights up in pieces as it is spoken). Every word is split
//    into syllables first; every highlight, pop and sound hit is timed to a
//    syllable boundary. `splitSyllables` is the single source of truth —
//    templates/scripts/type_test.mjs checks it against a table of words
//    (run it after any change here).
// 2. MEASURED layout. Nothing is eyeballed: font sizes, line heights,
//    safe margins and pop scales are constants in TYPE_SCALE, measured
//    against the example reel (see references/TYPE_BIBLE.md).
// 3. READABLE at 1080x1920 on a phone. At most 3 words per kinetic line,
//    at most 2 lines per frame, keyword amber #FFD84D, base white, accent
//    cyan #7CE3FF. A word never breaks mid-syllable across lines.

export const FPS = 30;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

// ---------------------------------------------------------------------------
// Syllables
// ---------------------------------------------------------------------------

const VOWELS = new Set(['a', 'i', 'u', 'e', 'o']);
const DIGRAPHS = new Set(['ng', 'ny', 'kh', 'sy']);
const CONSONANTS = new Set('bcdfghjklmnpqrstvwxyz'.split(''));

type Unit = { kind: 'C' | 'V'; text: string };

function tokenize(word: string): Unit[] {
  const w = word.toLowerCase();
  const units: Unit[] = [];
  let i = 0;
  while (i < w.length) {
    const two = w.slice(i, i + 2);
    if (DIGRAPHS.has(two)) {
      units.push({ kind: 'C', text: two });
      i += 2;
      continue;
    }
    const ch = w[i];
    if (VOWELS.has(ch)) {
      // Diphthong ai/au/oi: one vowel unit ONLY at word end
      // ("pan-tai", "pu-lau", "di-mu-lai"). Before a consonant the
      // vowels split ("a-ir", "ma-in", "ba-ik", "la-ut").
      if (
        i + 1 < w.length &&
        'aou'.includes(ch) &&
        'iu'.includes(w[i + 1]) &&
        i + 2 >= w.length
      ) {
        units.push({ kind: 'V', text: w.slice(i, i + 2) });
        i += 2;
        continue;
      }
      units.push({ kind: 'V', text: ch });
      i += 1;
      continue;
    }
    if (CONSONANTS.has(ch)) {
      units.push({ kind: 'C', text: ch });
      i += 1;
      continue;
    }
    i += 1; // skip anything else (digits, marks)
  }
  return units;
}

/**
 * Split an Indonesian word into syllables.
 *
 * Rules (Indonesian syllabification):
 * - a consonant between two vowels is the NEXT syllable's onset
 *   ("pa-gi", "se-be-lum", "me-na-war")
 * - a consonant before another consonant is the PREVIOUS syllable's coda
 *   ("pan-tai", "lang-sung", "ber-de-bat")
 * - a word-final coda may hold two consonants ("a-larm", "ker-tas")
 * - digraphs ng/ny/kh/sy are one consonant ("me-nga-lah-kan", "nya-man")
 * - ai/au/oi are one nucleus at word end only
 *   ("di-mu-lai", "pan-tai"), but two nuclei before a consonant
 *   ("a-ir", "ma-in", "ba-ik", "la-ut")
 *
 * Examples the test table pins down:
 *   membangunkan -> mem-ba-ngun-kan   alarm -> a-larm
 *   langsung    -> lang-sung          rahasia -> ra-ha-si-a
 *   mengalahkan -> me-nga-lah-kan     dimulai -> di-mu-lai
 */
export function splitSyllables(word: string): string[] {
  const clean = word.replace(/[^a-zA-Z]/g, '');
  if (clean.length === 0) return [];
  const units = tokenize(clean);
  if (!units.some((u) => u.kind === 'V')) return [clean];
  const syls: string[] = [];
  const n = units.length;
  let i = 0;
  while (i < n) {
    const start = i;
    // Onset: at most one consonant unit (never swallow the last unit).
    if (units[i].kind === 'C' && i + 1 < n) i += 1;
    // Nucleus: one vowel unit. If none follows, the stray consonants
    // belong to the previous syllable.
    if (i < n && units[i].kind === 'V') {
      i += 1;
    } else {
      if (syls.length > 0) {
        syls[syls.length - 1] += units.slice(start).map((u) => u.text).join('');
        break;
      }
      i += 1;
      syls.push(units.slice(start, i).map((u) => u.text).join(''));
      continue;
    }
    // Coda: take consonants while the unit after them is also a
    // consonant; at word end take up to two.
    while (i < n && units[i].kind === 'C') {
      if (i + 1 >= n) {
        i += 1;
        if (i < n && units[i].kind === 'C') i += 1;
        break;
      }
      if (units[i + 1].kind === 'C') {
        i += 1;
        continue;
      }
      break; // next unit is a vowel: this consonant is the next onset
    }
    syls.push(units.slice(start, i).map((u) => u.text).join(''));
  }
  return syls;
}

// ---------------------------------------------------------------------------
// Timing model
// ---------------------------------------------------------------------------

export interface WordTiming {
  word: string;
  segment: string;
  start: number; // seconds
  end: number; // seconds
  punch: boolean;
  syllables: string[];
}

export interface SyllableTiming {
  word: string;
  wordIndex: number;
  syllable: string;
  start: number;
  end: number;
}

/** Frame (at FPS) of a time in seconds. */
export const secToFrame = (sec: number): number => Math.round(sec * FPS);

/** Syllable active at `time` inside a word, or -1 if none. */
export function activeSyllable(
  wordIndex: number,
  word: WordTiming,
  syls: SyllableTiming[],
  time: number,
): number {
  if (time < word.start || time >= word.end) return -1;
  const inWord = syls.filter((s) => s.wordIndex === wordIndex);
  for (let k = 0; k < inWord.length; k += 1) {
    if (time >= inWord[k].start && time < inWord[k].end) return k;
  }
  return inWord.length - 1;
}

// ---------------------------------------------------------------------------
// Measured layout (see references/TYPE_BIBLE.md for how each number was set)
// ---------------------------------------------------------------------------

export const TYPE_SCALE = {
  /** Safe margins: text never leaves this box. */
  marginX: 96,
  marginTop: 220,
  marginBottom: 220,
  /** Keyword (1-2 words, the punch line of a frame): 120-150 px. */
  keywordPx: 132,
  keywordLineHeight: 1.08,
  /** Body line (supporting words): 64-80 px. */
  bodyPx: 72,
  bodyLineHeight: 1.18,
  /** Small label (segment tag, e.g. "HOOK"): 40 px, tracked out. */
  labelPx: 40,
  labelTracking: 0.32, // em
  /** Max words on one kinetic line, max lines per frame. */
  maxWordsPerLine: 3,
  maxLinesPerFrame: 2,
  /** Pop on a punch syllable: scale 1.00 -> 1.18, decay over 6 frames. */
  punchScale: 1.18,
  punchDecayFrames: 6,
  /** Syllable highlight must land within 1 frame of the spoken syllable. */
  karaokeToleranceFrames: 1,
} as const;

export const TYPE_COLORS = {
  base: '#FFFFFF',
  keyword: '#FFD84D', // amber — the punch word
  accent: '#7CE3FF', // cyan — numbers, time words
  dim: 'rgba(255,255,255,0.55)',
  outline: '#0B0B14',
  scrim: 'rgba(5,5,12,0.42)',
} as const;

/** Font stack: Archivo Black for keywords (loaded via @remotion/google-fonts
 *  in the buyer project), Inter for body, system sans as fallback. The
 *  template never depends on a font the buyer does not have — if Archivo
 *  Black is missing, the fallback is bold system sans at the same size. */
export const FONT_STACK = {
  keyword: '"Archivo Black", "Arial Black", sans-serif',
  body: '"Inter", "Helvetica Neue", Arial, sans-serif',
} as const;

/**
 * Break a list of words into kinetic lines: at most maxWordsPerLine words
 * per line, and a word is never split (Indonesian words break only between
 * syllables, and a kinetic line never breaks a word at all).
 */
export function kineticLines(words: string[]): string[][] {
  const lines: string[][] = [];
  let cur: string[] = [];
  for (const w of words) {
    if (cur.length >= TYPE_SCALE.maxWordsPerLine) {
      lines.push(cur);
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length > 0) lines.push(cur);
  return lines;
}

/**
 * Easing for the pop: 0 at the punch frame, 1 at the peak (2 frames in),
 * decaying back to 0 over punchDecayFrames. Pure function of frames so a
 * still at any frame grades exactly like the video.
 */
export function punchEase(framesSincePunch: number): number {
  if (framesSincePunch < 0) return 0;
  if (framesSincePunch <= 2) return framesSincePunch / 2;
  const d = (framesSincePunch - 2) / TYPE_SCALE.punchDecayFrames;
  if (d >= 1) return 0;
  return 1 - d;
}
