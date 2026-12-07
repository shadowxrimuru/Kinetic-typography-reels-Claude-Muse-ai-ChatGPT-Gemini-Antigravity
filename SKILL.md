---
name: Kinetic Typography Reels — Claude, Muse AI, ChatGPT, Gemini & Antigravity
description: Make a ~30-60 s vertical kinetic-typography reel in Indonesian (syllable karaoke text that lights up as it is spoken, over procedural WebGL layers — amber dust, indigo silk, glass ring — with shape-continuity transitions and a beat track (the synthesized audio system is in the complete edition on Agensi.io)), rendered with three.js inside Remotion on your own PC, with no AI video generator and no specific model required. Proven on "Tiga Detik yang Mengubah Pagi" (40 s). Use when the user asks for a kinetic-type reel, a text-motion video, karaoke text for a lidi/dialog/horror title, or says "use the kinetic typography skill".
---

# Kinetic Typography Reels (three.js + Remotion)

Proven example: **"Tiga Detik yang Mengubah Pagi"**. An original 40 s
reel about a morning routine — 143 words, 324 syllables, 3.58 words/s,
6 segments, 1200 frames.
- Code: `templates/kinetic/` of your Remotion project (composition
  `KineticReel`, 1080x1920, 30 fps).
- Script and timings: `templates/SCRIPT_example.md`,
  `templates/kinetic/words.json`, `syllables.json`, `segments.json`.
- Sound: the synthesized audio system (`templates/audio/`) is in the complete edition on Agensi.io — in this free edition, bring your own finished audio track (voice + music + SFX) and mux it in step 12.
- Style research: `references/TYPE_BIBLE.md`, `references/KASUS.md`.

The look is measured, not guessed: every number in "Final type
values" below was set against the example reel and checked frame by
frame. Start every new reel from `templates/kinetic/` — the look
lives in those values; the text lives in `words.json`, the segments
in `segments.json`, the layers in `layers.ts`.

**No model lock-in.** This skill does not depend on any one model.
The source pattern needed a specific flagship model; this version was
rewritten so any capable model (Claude, Muse, ChatGPT, Gemini) can run
it: the instructions are plain steps, the code is plain TypeScript +
Python, and the WebGL is plain three.js with no model-specific
features. If a step says "ask the model", any of the four works.

User rules that apply to every reel made with this skill:
- Text is Indonesian. Karaoke is per SYLLABLE, never per word.
- At most 3 words per kinetic line, at most 2 lines per frame.
- Punch words are amber (#FFD84D); numbers and time words are cyan
  (#7CE3FF); the active syllable is cyan while spoken.
- A word never breaks across lines, and never breaks mid-syllable.
- Every factual claim in the text is verified first, with its source
  at the top of the script. Motivational text states no fact.
- Standard mix (complete edition audio system): voice unchanged, music -6 dB ducked under punch
  words, SFX -6 dB. In this free edition, apply the same mix to your own audio track.
- Final export 2K vertical: 1440x2560, `--scale 1.3333`.
- Save after every step.
- "Just do it" once the script is approved.

> **Free edition (GitHub):** this repo contains the visual kinetic-typography engine (`templates/kinetic/`, `templates/scripts/`, `project/`), the type bible and case library, and the example script. The complete audio synthesis system (`templates/audio/`, 8 files) is in the complete edition on Agensi.io: https://www.agensi.io/skills/kinetic-typography-reels

## 0. Fast preview first (read this before you render anything)

Rendering is the slow part of this skill. A 2K render runs at roughly
2-4 frames per second on a machine without a GPU (about 10 minutes
for a 40 s reel). Never start with a full render. Work in this order:

1. **Stills first.** Render 6 key frames at half scale (hook, setting,
   action, snap, explanation, closing) with
   `node templates/scripts/stills.mjs out/<name>/x_ 100,400 0.5`.
   A still takes 3-8 s after a ~40 s bundle. Fix the type from stills.
2. **Flat preview.** Run the whole reel at 540x960 with `PREVIEW=1`
   (CSS gradients, no WebGL) and watch it once. Only then run the
   2K render with WebGL on.
3. **GPU probe.** The stills script tries WebGL once; if it fails it
   re-runs in flat mode by itself and tells you. A flat still has the
   same layout and type as the master — only the background is flat.
4. **Disk.** Every Remotion bundle copies `public/` into the temp
   folder and never deletes it. Always render with `TEMP`/`TMP`
   pointed at a big drive, and delete old `remotion-webpack-bundle-*`
   folders when a project is finished. See Gotchas.

## 1. The 6-part prompt template

Every reel starts from ONE prompt with 6 parts. Write all six before
you touch code — a reel that skips a part comes out generic.

1. **Teks & pesan.** The full text, in Indonesian, with the ONE idea
   the viewer must remember. Mark the punch words (the words the voice
   leans on) with `*asterisks*` in the draft. No more than 1 punch
   word per 4 words.
2. **Gaya tipografi.** Keyword size, body size, palette (base /
   keyword / accent), font pair. Defaults are in `TYPE_SCALE`
   (`type.ts`) — change them only with a reason written down.
3. **Segmen & ritme.** The 6 segments (Hook / Setting / Action / Snap
   / Explanation / Closing), each with a frame range, a word count and
   a BPM. Total 30-60 s, 3.5-3.9 words/s.
4. **Layer & transisi.** One WebGL layer per segment (dust / silk /
   ring) and one transition into each segment (morph / slide / split /
   zoom). A layer changes only at a segment boundary.
5. **Musik & SFX.** BPM per segment, the bass note cycle, which words
   get a pop, which transitions get a whoosh. The music is made FROM
   the timeline — never composed separately. (The synthesized-SFX + original-score audio system, `templates/audio/`, is in the complete edition on Agensi.io — in this free edition, plan the music here and prepare your own audio track from this plan, then mux it in step 12.)
6. **Render & QA.** Stills list, preview scale, final scale, the QA
   script to run (`frames.py` before the render, `reel_qa.py` after).

## 2. Pipeline

1. **Topic and text.** One idea, one text, Indonesian. Write the
   facts with their source at the top of `SCRIPT.md` (if the reel
   states any). Beat formula from the example reel:
   - **Hook:** the absurd or relatable fact in one line.
   - **Setting:** place, time of day, a named everyday person.
   - **Action:** escalation over three or four beats, each bigger.
   - **Snap:** the moment it peaks.
   - **Explanation:** one idea through an everyday analogy.
   - **Closing:** the takeaway + a question or a count.
   - Never describe on screen what the viewer already sees.
2. **Voice.** Record or generate `voice.wav`, then make its word
   timings `words.json` (any speech-to-text with word times).
   - Put them in the project folder, e.g. `~/kinetic-reel/voice/`.
   - Hand-fix the word timings. Everything is timed to `words.json`.
3. **Syllables.** Split every word with `splitSyllables` (`type.ts`)
   and write `syllables.json` (word, wordIndex, syllable, start, end).
   - Syllable duration is proportional to syllable count; pauses sit
     AFTER the last syllable (comma 0.12 s, period 0.35 s, em dash
     0.20 s, scaled to the total).
   - Run `node templates/scripts/type_test.mjs` after any change to
     the splitter — 85 words pinned, exit 0 required.
4. **Segments.** Split the words into the 6 segments and write
   `segments.json` (id, name, startFrame, endFrame, startWord,
   endWord, layer, transition, bpm).
   - Verify with `python3 templates/scripts/frames.py
     templates/kinetic`: words tile 0-40 s, syllables tile each word,
     segments tile 0-1200 frames, no gaps or overlaps.
5. **Shot plan** in `timeline.ts`: copy `templates/kinetic/` to
   `src/videos/<name>/`, register a new composition next to
   `KineticReel` in `src/Root.tsx`, and rename it.
   - `SEGMENTS`: id, frames, layer, transition, bpm.
   - `WORDS` / `SYLLABLES`: the timing data, imported as JSON.
   - `wordsAtFrame`: words visible now (6-frame hold after speech).
   - `beatGrid` / `punchTimes`: the music timeline, derived — never
     typed by hand.
6. **Layers** (`layers.ts`): one of dust / silk / ring per segment.
   - `createLayer(kind)` returns `{ scene, camera, update, dispose }`.
   - `update(frame)` sets uniforms from the frame only — never from
     wall-clock time, so stills match video.
   - Layer changes happen only at segment boundaries; the text
     transition masks the cut.
7. **Transitions** (`transitions.ts`): morph / slide / split / zoom,
   12 frames (0.4 s), smoothstep easing only.
   - The shared shape (the centre dot in morph/split) is what survives
     the cut — the eye never loses the thread.
8. **Post** (`post.ts`): glow 0.45, vignette 0.35, grain OFF.
   - Every parameter scales with height / 1920.
9. **Sound** — the complete audio system (`templates/audio/`:
   timeline.py, dsp.py, instruments.py, music.py, sfx.py, sfx_gen.py,
   mix.py) is in the complete edition on Agensi.io: event table ->
   beat track + SFX stem -> mix with voice; output mix.wav (48 kHz,
   exact length), stems and cues.md. In this free edition, prepare
   your own audio track (voice + music + SFX) and mux it in step 12,
   then lock the picture's time constants before the sound is made —
   any later timing change means re-running the sound.
10. **Look checks.** Run `node templates/scripts/stills.mjs
    out/<name>/x_ 100,400 0.5`.
    - Make side-by-sides against reference frames with `python
      templates/scripts/sbs_sheet.py out.jpg --ours ... --ref ...`.
    - Send them to a strong verifier: 1-3 images, a <=200-word
      verdict.
11. **Stitching.** A reel longer than 60 s is built as TWO reels
    (two compositions) and stitched with ffmpeg concat — never by
    stretching one timeline past 60 s (karaoke timing drifts and the
    segment rhythm breaks). The stitch point is a closing segment
    followed by a hook segment; the whoosh covers the join.
12. **Final render.**
    - `npx remotion render src/index.ts <Comp> out/<name>/video.mp4
      --codec h264 --crf 16 --scale 1.3333`
    - Mux with `-map 0:v:0 -map 1:a:0` (Remotion writes a silent audio
      track).
    - QA: `python templates/scripts/reel_qa.py final.mp4
      templates/kinetic out/<name>/qa` checks frame count, black /
      white / frozen frames and loudness.
    - Fix anything it finds, then run a deep audit.
13. **Deliver.** Send the final mp4, update memory, write notes.

## Final type values (example reel; all in `templates/kinetic/`)

Start every new reel from `templates/kinetic/`: the look lives in
these values, the text lives in `words.json` / `segments.json`.
- **Canvas** (`type.ts`): 1080x1920, 30 fps; safe margins 96 px
  sides, 220 px top/bottom; max 3 words per line, max 2 lines per
  frame; word hold 6 frames after speech.
- **Type** (`TYPE_SCALE`): keyword 132 px / 1.08 (Archivo Black),
  body 72 px / 1.18 (Inter), label 40 px tracked 0.32 em uppercase.
  Punch pop 1.00 -> 1.18, peak at 2 frames, decay over 6 frames.
  Karaoke tolerance +/- 1 frame.
- **Colour** (`TYPE_COLORS`): base #FFFFFF, keyword #FFD84D amber,
  active syllable #7CE3FF cyan, unspoken rgba(255,255,255,0.55),
  outline #0B0B14 2 px + 4 px drop shadow, scrim radial
  rgba(5,5,12,0.42). Contrast (computed, WCAG): white on dust
  16.0-19.5:1, amber on dust 11.5-14.1:1, cyan on silk 10.1-12.6:1.
- **Layers** (`layers.ts`): dust — 900 amber particles drifting up
  0.25-0.8 m/s; silk — two travelling sine waves 0.55 / 0.38 rad/s,
  indigo -> teal; ring — glass torus rotating 0.35 rad/s, fresnel rim
  amber <-> cyan drifting 0.5 rad/s.
- **Transitions** (`transitions.ts`): 12 frames, smoothstep; morph
  collapses to a 26 px centre dot, slide moves 420 px, split spreads
  260 px, zoom scales 1.0 -> 1.35 out / 0.85 -> 1.0 in.
- **Post** (`post.ts`): glow 0.45 (4-tap bright blur), vignette 0.35,
  grain OFF.
- **Sound** (complete edition audio system): 116 BPM, kick every
  beat, hats on offbeats, bass walks C3-E3-G3-A3-G3-E3; pop on punch
  words, whoosh + thump on transitions; music -6 dB ducked -6 dB more
  for 0.25 s after each punch; mix target -14 dBFS RMS. In this free
  edition, use these values as the spec for your own audio track.

## Type targets (measured from the example reel; see references/TYPE_BIBLE.md)
- **Readability:** white on dust 16.0-19.5:1, amber on dust
  11.5-14.1:1, cyan on silk 10.1-12.6:1 — all far above WCAG AA 4.5:1.
  Dim (unspoken) syllables ~6.4:1.
- **Karaoke:** highlight lands within 1 frame of the spoken syllable;
  324/324 syllables in the example tile their words exactly.
- **Pace:** 3.58 words/s, ~0.11 s per syllable; 143 words in 40.0 s.
- **Motion:** punch pop peaks at 2 frames and is gone by 8; transitions
  are 12 frames; no linear moves anywhere (smoothstep only).
- **Sound:** in the complete edition, 122 events (80 beats, 37
  punches, 5 whooshes) all derived from the picture timeline; mix RMS
  -14 dBFS. In this free edition, derive your own event list from the
  picture timeline the same way.

## Look-match loop (how the example look was reached; reuse for any "make it look like X" pass)
1. **Measure the reference first.** One analysis pass per topic (type
   scale, colour, motion, layers, sound), each writing numbers, not
   adjectives, to `references/reports/<topic>.md`. Reports are the
   source of truth for every pass after.
2. **Sandboxes, one owner per file.** Copy the project folder to
   `src/sandboxes/<n>/` with entries `src/sandboxes/<n>/index.tsx`.
   Ownership:
   - type: type.ts (splitter, scale, colours)
   - layers: layers.ts, post.ts (WebGL layers, post pass)
   - motion: transitions.ts, timeline.ts (transitions, segments, beats)
   - comp: Kinetic.tsx (composition, text layout, flat fallback)
   - audio: (complete edition only — `templates/audio/*`: timeline,
     instruments, music, mix; in this free edition, audio is prepared
     outside the skill)
   Agents only edit their own files in their own sandbox and render
   stills with `ENTRY=src/sandboxes/<n>/index.tsx node
   templates/scripts/stills.mjs out/<name>/<n>/x_ <frames> 0.5`.
3. **Merge** with `python templates/scripts/merge.py
   [type,layers,motion,comp]` (backs main up to
   `backup/<name>_<time>/`, copies owned files only). Then `npx tsc
   --noEmit` (filter to the project folder), then **re-sync every
   sandbox from main** before the next round.
4. **Verify** with a fresh verifier: side-by-side sheets (`python
   templates/scripts/sbs_sheet.py out.jpg --ours a b --ref r1 r2`),
   score each area out of 10 (type scale / colour / karaoke timing /
   layers / transitions / sound) plus a numbered fix list with frame
   numbers. Map each fix to the file owner and resume that owner's pass.
5. Contracts between owners live in exported constants (e.g.
   `TYPE_SCALE` / `TYPE_COLORS` from type.ts, `SEGMENTS` /
   `TOTAL_FRAMES` from timeline.ts, `POST_DEFAULTS` from post.ts).
   Changing a contract means telling every owner that reads it.

## Gotchas
- A syllable highlight 2 frames late reads as a mistake. Hand-fix
  `words.json` timings; never trust raw speech-to-text times.
- Indonesian words break ONLY between syllables — and a kinetic line
  never breaks a word at all. A mid-word break is the classic
  first-reel failure.
- Diphthongs ai/au/oi are ONE syllable at word end only ("pan-tai",
  "di-mu-lai") but TWO before a consonant ("a-ir", "ma-in", "ba-ik").
  The splitter pins this down; run `type_test.mjs` after any change.
- Layer changes happen only at segment boundaries. A mid-segment
  layer switch reads as a glitch, not a transition.
- WebGL context creation can fail on headless machines: the component
  falls back to flat mode by itself — check the still, not the exit
  code, to know which mode rendered.
- Grain at 0.02 made the 2K file ~4x bigger and turns to mush on
  video platforms; the reference has none. Keep it off.
- **Disk:** every Remotion bundle copies `public/` into the temp
  folder and never deletes it. Always render with `TEMP`/`TMP`
  pointed at a big drive (stills.mjs sets it itself). A render dying
  with `ENOSPC` is the classic first-project failure.
- In JS strings write a temp path with forward slashes, never
  backslashes (`\r` becomes a carriage return).
- Remotion writes a silent audio track: mux with `-map 0:v:0 -map
  1:a:0`.
- Scratch `.ts` files inside `out/` break `tsc`: name them `.txt`.
- 2K renders run ~2-4 fps on SwiftShader (about 10 min for 40 s).
  Stills at 0.5 take 3-8 s each after a ~40 s bundle.
- **Preview discipline:** if the 6 preview stills look wrong, the
  full render will look wrong too — fix stills first, never "render
  and see".

## Readability traps (check every new segment for these)
- More than 3 words on a kinetic line reads as a paragraph, not a
  punch — split the line, even if the rhythm says otherwise.
- A punch word that shares its line with 2 body words loses its pop;
  give punch words their own line when the beat allows it.
- Amber on the brightest dust moment is still 11.5:1 — but amber on a
  white flash frame is not. Never put a white flash behind amber text.
- The active syllable in cyan on the silk layer is 10.1:1 — but only
  while the wave crest is dark. Check the crest frames, not the
  troughs.
- A transition that starts before the last word of the old segment
  has finished speaking cuts the karaoke mid-word. Transitions start
  at segment boundaries only.
- Flat holds read as freezes in QA (frozen span >= 12 f): the text
  layer must change (a syllable, a pop, a line) at least every 12
  frames — the karaoke guarantees this while words are spoken, but a
  silent gap longer than 0.4 s needs a layer drift or a label change.

## License and attribution

- This skill is an original work, written from scratch. New content
  (skill text, template story, typography system, code) is
  © 2026 Ade Nurcahya Dandika, licensed under the MIT License — see
  `LICENSE.md`.
- The pipeline architecture is adapted from
  `tuzhechen2005/opus-video-skills` (kinetic-reel skill, MIT License,
  Copyright (c) 2026 tuzhechen2005; some templates © 2026 John Heibel).
  The original code and text were NOT copied; the architecture (6-part
  prompt template, multi-segment stitching, frame-extraction
  verification, shape-continuity transitions, music from the same
  timeline) was adapted, and every file in this package — code,
  scripts, story and documentation — was written anew for this
  skill. The original MIT license text is reproduced in
  `ATTRIBUTION.md`.
- Reference material from the original project is NOT included in this
  package (study material only).
- The `painted-animation` skill from the same source repo is NOT part
  of this package — its lessons are folded into the separate
  hand-painted animation product.
- Story, text and voice in your reels must always be your own.
