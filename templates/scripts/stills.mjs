#!/usr/bin/env node
// stills.mjs — Render still frames through Remotion, fast-preview first.
//
// Usage:
//   node stills.mjs out/<name>/x_ 100,400 0.5 [--comp KineticReel] [--entry <path>]
//
//   out/<name>/x_   output prefix; files become x_100.png, x_400.png
//   100,400         comma-separated frame numbers
//   0.5             render scale (0.5 = 540x960 preview stills)
//
// FAST PREVIEW PATH: scale < 1 sets PREVIEW=1, so the composition renders
// its flat fallback (CSS gradient, no WebGL) first. Check the small
// stills before paying for a full render. On a GPU-less machine the
// stills script falls back to PREVIEW=1 by itself if the WebGL still
// fails: it tries once at full quality, and on a non-zero exit re-runs
// with PREVIEW=1 and reports the fallback (the look is the same layout
// and type, only the background is flat — see Kinetic.tsx).
//
// Environment:
//   ENTRY  entry point: the project to render (defaults to the sibling
//          project dir). The script runs `remotion still` inside it.
//   TEMP   Remotion copies public/ into temp on every bundle and never
//          deletes it. This script points TMPDIR at its own folder
//          (<entry-dir>/.tmp-stills) on a drive you control, so stills
//          never fill the system drive. Clean it by hand after a
//          session; its contents are safe to delete.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const USAGE = `usage: node stills.mjs out/<name>/x_ 100,400 0.5 [--comp KineticReel] [--entry <path>]`;

const args = process.argv.slice(2);
if (args.length < 3) {
  console.error(USAGE);
  process.exit(2);
}
const [outPrefix, framesArg, scaleArg] = args;
let comp = 'KineticReel';
let entry = process.env.ENTRY ?? null;
for (let i = 3; i < args.length; i += 1) {
  if (args[i] === '--comp') comp = args[++i];
  else if (args[i] === '--entry') entry = args[++i];
}
const frames = framesArg.split(',').map((f) => Number.parseInt(f, 10));
const scale = Number.parseFloat(scaleArg);
if (frames.some((f) => !Number.isFinite(f)) || !Number.isFinite(scale)) {
  console.error(USAGE);
  process.exit(2);
}
if (!entry) {
  entry = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'project');
}
const outDir = dirname(resolve(outPrefix));
mkdirSync(outDir, { recursive: true });
const tmpDir = join(entry, '.tmp-stills');
mkdirSync(tmpDir, { recursive: true });

function runStills(preview) {
  let failed = false;
  for (const frame of frames) {
    const out = `${outPrefix}${frame}.png`;
    const env = {
      ...process.env,
      TMPDIR: tmpDir,
      TEMP: tmpDir,
      ...(preview ? { PREVIEW: '1' } : {}),
    };
    const r = spawnSync(
      'npx',
      ['remotion', 'still', 'src/index.ts', comp, out,
       '--frame', String(frame), '--scale', String(scale), '--overwrite'],
      { cwd: entry, env, stdio: 'inherit' },
    );
    if (r.status !== 0) {
      console.error(`still frame ${frame} failed (preview=${preview})`);
      failed = true;
      break;
    }
    console.log(`still: ${out}`);
  }
  return !failed;
}

const preview = scale < 1;
if (runStills(preview)) {
  process.exit(0);
}
if (!preview) {
  console.error('WebGL still failed — retrying in flat preview mode (PREVIEW=1).');
  if (!existsSync(join(entry, '.tmp-stills'))) mkdirSync(join(entry, '.tmp-stills'), { recursive: true });
  process.exit(runStills(true) ? 0 : 1);
}
process.exit(1);
