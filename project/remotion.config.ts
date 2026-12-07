// remotion.config.ts — Standard Remotion config for this project.
//
// ---------------------------------------------------------------------------
// DISK WARNING — read before the first render:
// Every Remotion bundle copies the whole public/ folder into a temp
// directory and NEVER deletes it. Renders pile up fast on a small drive.
//   1. Point TEMP at a large drive before rendering:
//        Windows:  set TEMP=D:\remotion-temp
//        macOS/Linux: export TMPDIR=/Volumes/BigDrive/remotion-temp
//      (The stills script does this automatically for stills.)
//   2. Clean the temp folder by hand after a render session.
//   3. Keep public/ lean: only files the video actually loads belong
//      there. Reference sheets and drafts live outside public/.
// ---------------------------------------------------------------------------
// GPU NOTE: the WebGL layers are light (one shader per layer, no env
// map), but a machine without a GPU should still preview first:
//   PREVIEW=1  ->  flat CSS-gradient backgrounds, no WebGL at all.
// A full 2K render on SwiftShader runs roughly 2-4 fps; stills at 0.5
// take 3-8 s each after a ~40 s bundle. Fix the look from stills.

import { Config } from '@remotion/cli/config';

// JPEG stills: smaller than PNG, indistinguishable after the grade.
Config.setVideoImageFormat('jpeg');

// Overwrite outputs without prompting, so scripted renders never stall.
Config.setOverwriteOutput(true);

// Three.js needs a real GL context in headless Chromium. ANGLE is the
// default on Remotion 5; on Remotion 4 it must be set explicitly.
// GPU-less machines: use 'swangle' instead (SwiftShader software GL).
Config.setChromiumOpenGlRenderer('angle');

// Give slow first frames (shader compile) room.
Config.setDelayRenderTimeoutInMilliseconds(30000);

// Keep the browser cache out of the project folder.
Config.setChromiumMultiProcessOnLinux(true);
