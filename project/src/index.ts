// index.ts — Remotion entry point: registers the root component.
//
// Run from this project folder:
//   npm run preview        (Remotion Studio)
//   npm run render         (2K final)
//   npm run render:preview (540x960 flat preview)

import { registerRoot } from 'remotion';

import { RemotionRoot } from './Root';

registerRoot(RemotionRoot);
