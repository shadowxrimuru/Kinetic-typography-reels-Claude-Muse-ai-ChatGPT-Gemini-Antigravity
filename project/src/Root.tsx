// Root.tsx — Remotion composition registration for the kinetic reel.
//
// One composition: "KineticReel", vertical 1080x1920 at 30 fps. The
// reel itself lives in templates/kinetic/Kinetic.tsx; this file only
// registers it and derives the duration from the timeline, so the
// timeline stays the single source of truth for length.
//
// FAST PREVIEW PATH — the value-add of this skill:
//   PREVIEW=1  ->  flat mode (CSS gradients, no WebGL). Render stills
//   at 540x960 first (see templates/scripts/stills.mjs), watch the
//   preview render, and only then run the 2K render. Every pixel
//   parameter in the template scales with height / 1920, so a preview
//   still grades exactly like the master.

import { Composition } from 'remotion';
import type { FC } from 'react';

import { TOTAL_FRAMES, FPS } from '../../templates/kinetic/timeline';
import { Kinetic } from '../../templates/kinetic/Kinetic';

export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const VIDEO_FPS = FPS;

export const RemotionRoot: FC = () => {
  return (
    <Composition
      id="KineticReel"
      component={Kinetic}
      durationInFrames={TOTAL_FRAMES}
      fps={VIDEO_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
      defaultProps={{
        // Set true on GPU-less machines: CSS gradients, no WebGL.
        flat: false,
        // Post defaults live in templates/kinetic/post.ts (POST_DEFAULTS).
        post: undefined,
      }}
    />
  );
};
