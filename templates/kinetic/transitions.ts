// transitions.ts — shape-continuity transitions between segments.
//
// A shape-continuity transition keeps ONE shape alive across the cut:
// the outgoing text collapses into a shape (a dot, a line, a ring) and
// the incoming text grows out of that same shape. The eye never loses
// the thread, so a cut feels like a morph instead of a jump.
//
// Four transitions, each a pure function of (frame, startFrame, dur):
//   morph — outgoing words shrink toward the frame centre dot, incoming
//           words grow out of the same dot (the default; most continuous)
//   slide — outgoing line slides left while fading, incoming slides in
//           from the right on the same baseline (fast, for action beats)
//   split — the outgoing line splits at its middle and the two halves
//           fly apart; the incoming line assembles from the split point
//   zoom  — camera punch: outgoing scales 1.0 -> 1.35 and fades, incoming
//           scales 0.85 -> 1.0 (for the snap / hook punch)
//
// All four are deterministic per frame (no wall clock), so a still at
// any frame matches the video exactly. Transition length is 12 frames
// (0.4 s) unless a segment overrides it.

export type TransitionKind = 'morph' | 'slide' | 'split' | 'zoom';

export const TRANSITION_FRAMES = 12;

/** Progress 0..1 of the transition at `frame` (0 before, 1 after). */
export function transitionProgress(
  frame: number,
  startFrame: number,
  durFrames: number = TRANSITION_FRAMES,
): number {
  const p = (frame - startFrame) / durFrames;
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return p;
}

/** Smoothstep — the only easing used in transitions (no linear moves). */
export function smoothstep(p: number): number {
  const x = Math.min(1, Math.max(0, p));
  return x * x * (3 - 2 * x);
}

export interface TransitionTransform {
  /** Scale of the outgoing text (1 = normal). */
  outScale: number;
  /** Opacity of the outgoing text (0..1). */
  outOpacity: number;
  /** Horizontal shift of the outgoing text in px (0 = centred). */
  outX: number;
  /** Scale of the incoming text. */
  inScale: number;
  /** Opacity of the incoming text. */
  inOpacity: number;
  /** Horizontal shift of the incoming text in px. */
  inX: number;
  /** Radius in px of the shared "continuity dot" at the centre. */
  dotRadius: number;
}

/**
 * Transform for both text layers at a frame inside a transition.
 * Before the transition starts: outgoing fully visible, incoming hidden.
 * After it ends: the reverse. In between, the two are driven by the
 * transition kind — the dot is the shape that survives the cut.
 */
export function transitionTransform(
  kind: TransitionKind,
  frame: number,
  startFrame: number,
  durFrames: number = TRANSITION_FRAMES,
): TransitionTransform {
  const p = smoothstep(transitionProgress(frame, startFrame, durFrames));
  const idle: TransitionTransform = {
    outScale: 1,
    outOpacity: 1,
    outX: 0,
    inScale: 1,
    inOpacity: 0,
    inX: 0,
    dotRadius: 0,
  };
  const done: TransitionTransform = {
    outScale: 1,
    outOpacity: 0,
    outX: 0,
    inScale: 1,
    inOpacity: 1,
    inX: 0,
    dotRadius: 0,
  };
  if (p <= 0) return idle;
  if (p >= 1) return done;
  switch (kind) {
    case 'morph':
      // Both collapse into / grow out of a centre dot (max radius 26 px).
      return {
        outScale: 1 - 0.92 * p,
        outOpacity: 1 - p,
        outX: 0,
        inScale: 0.08 + 0.92 * p,
        inOpacity: p,
        inX: 0,
        dotRadius: 26 * Math.sin(Math.PI * p),
      };
    case 'slide':
      return {
        outScale: 1,
        outOpacity: 1 - p,
        outX: -420 * p,
        inScale: 1,
        inOpacity: p,
        inX: 420 * (1 - p),
        dotRadius: 0,
      };
    case 'split': {
      // Halves fly apart (see splitSpread); the dot marks the split point.
      return {
        outScale: 1 - 0.3 * p,
        outOpacity: 1 - p,
        outX: 0,
        inScale: 1,
        inOpacity: p,
        inX: 0,
        dotRadius: 10 * Math.sin(Math.PI * p),
      };
    }
    case 'zoom':
      return {
        outScale: 1 + 0.35 * p,
        outOpacity: 1 - p,
        outX: 0,
        inScale: 0.85 + 0.15 * p,
        inOpacity: p,
        inX: 0,
        dotRadius: 0,
      };
    default:
      return idle;
  }
}

/** Horizontal offset of the two split halves (px) — the caller renders
 *  the outgoing line twice, once shifted -spread and once +spread, each
 *  clipped to its half by CSS. Kept separate so the split stays exact. */
export function splitSpread(
  frame: number,
  startFrame: number,
  durFrames: number = TRANSITION_FRAMES,
): number {
  const p = smoothstep(transitionProgress(frame, startFrame, durFrames));
  return 260 * Math.sin(Math.PI * p);
}
