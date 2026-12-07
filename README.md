# Kinetic Typography Reels — Claude, Muse AI, ChatGPT, Gemini & Antigravity

Make a ~30-60 s vertical kinetic-typography reel in Indonesian: syllable karaoke text that lights up as it is spoken, over procedural WebGL layers — amber dust, indigo silk, glass ring — with shape-continuity transitions, rendered with three.js inside Remotion on your own PC, with no AI video generator. Proven on "Tiga Detik yang Mengubah Pagi" (40 s, 143 words, 324 syllables, 3.58 words/s, 6 segments, 1200 frames).

- **Format:** 9:16, 1080×1920 preview, 2K vertical export (1440×2560), 30 fps. Indonesian text; karaoke per syllable, never per word; at most 3 words per kinetic line, at most 2 lines per frame.
- **Style:** measured, not guessed — every type value (scale, colour, motion, layers) was set against the example reel and checked frame by frame. The Indonesian syllable splitter is verified on 85/85 test words (digraphs ng/ny/kh/sy as one unit; diphthongs ai/au/oi one syllable only at word end).
- **Workflow:** 6-part prompt template (text & message, typography style, segments & rhythm, layers & transitions, music & SFX, render & QA) → script → voice → syllables → segments → layers/transitions → look checks → render → deliver. Stills first, flat preview, then the 2K render.
- **Honest note:** a 2K render runs at roughly 2-4 frames per second (about 10 minutes for a 40 s reel) on a machine without a GPU. This skill is built around fast preview stills, a 540p flat preview render (`PREVIEW=1`, CSS gradients, no WebGL), and an automatic flat fallback if the WebGL context fails. A full render has not been tested on every machine.

## Free edition (this repo)

This is the free edition (v1). It contains the complete visual engine: `templates/kinetic/` (Kinetic.tsx, type.ts, layers.ts, transitions.ts, post.ts, timeline.ts, segments.json, words.json, syllables.json), `templates/scripts/` (stills, type test, frame verification, reel QA, shot tools, merge, side-by-side sheets), `project/` (Remotion project scaffold), `references/TYPE_BIBLE.md` and `references/KASUS.md`, and the example script `templates/SCRIPT_example.md` ("Tiga Detik yang Mengubah Pagi", 143 words / 40 s).

The complete audio synthesis system (`templates/audio/`: event table → synthesized SFX + original score, 8 files) is **not** in this repo — it is in the complete edition.

## Complete edition ($6 on Agensi.io)

The complete edition adds the full audio system: https://www.agensi.io/skills/kinetic-typography-reels

## Structure

```
├── SKILL.md                 # Workflow + operating rules (read this first)
├── README.md                # This file
├── LICENSE.md               # MIT License
├── ATTRIBUTION.md           # Credit to the adapted source (tuzhechen2005, MIT)
├── .gitignore               # Ignores Python bytecode caches
├── references/
│   ├── TYPE_BIBLE.md        # Measured type bible
│   └── KASUS.md             # 6 case presets from the creator's videos
├── templates/
│   ├── SCRIPT_example.md    # Example script: "Tiga Detik yang Mengubah Pagi" (143 words / 40 s)
│   ├── kinetic/             # three.js template: type, layers, transitions, post, timeline
│   │   ├── Kinetic.tsx, type.ts, layers.ts, transitions.ts, post.ts
│   │   ├── timeline.ts, segments.json, words.json, syllables.json
│   └── scripts/             # stills.mjs, type_test.mjs, frames.py, reel_qa.py, shots.py, merge.py, sbs_sheet.py
└── project/                 # Remotion scaffold: package.json, remotion.config.ts, src/
```

## How to use

1. Install this folder as a skill in Claude, Muse AI, ChatGPT, Gemini, or Antigravity.
2. Ask for a kinetic typography reel: give it one Indonesian idea to remember, and the skill guides it from the 6-part prompt and script to syllables, layers, look checks, and a rendered MP4.
3. Preview first: render 6 key stills at half scale, fix the type from stills, watch the 540p flat preview once, then the 2K final. Bring your own finished audio track (voice + music + SFX) and mux it in step 12 — the synthesized audio system is in the complete edition.

## Origin & credit

Original work, written from scratch by Ade Nurcahya Dandika (© 2026, MIT). The pipeline architecture is adapted from **opus-video-skills** (kinetic-reel skill) by **tuzhechen2005** (https://github.com/tuzhechen2005/opus-video-skills, MIT License, Copyright (c) 2026 tuzhechen2005; some templates © 2026 John Heibel) — the original code and text were NOT copied; the architecture (6-part prompt template, multi-segment stitching, frame-extraction verification, shape-continuity transitions, music from the same timeline) was adapted. The original MIT license text is reproduced in `ATTRIBUTION.md`.

## License

MIT License — Copyright (c) 2026 Ade Nurcahya Dandika. See `LICENSE.md`.

## More Skills from the Same Creator

- **Stickman World Unstoppable Shorts — Claude, Muse AI, ChatGPT & Gemini** (free) — vertical 9:16 animated shorts with cute 3D stickman characters, a stylized 3D cartoon world, and professional camera moves. https://github.com/shadowxrimuru/Melek-ilmu-stickman-shorts-claude
- **Oyen Stick Figure Shorts — Claude, Muse AI, ChatGPT & Gemini** (free) — vertical 9:16 stick-figure Shorts: a thin-line blue figure under a full moon, a minimalist house, and big bilingual text (Indonesian + English). https://github.com/shadowxrimuru/Oyen-stick-figure-shorts-Claude-Muse-ai-cgpt-Gemini-
- **Stickman World Unstoppable Shorts — Claude, Muse AI, ChatGPT & Gemini** ($2) — the complete edition on Agensi.io. https://www.agensi.io/skills/stickman-world-unstoppable-shorts
- **Oyen Stick Figure Shorts — Claude, Muse AI, ChatGPT & Gemini** ($2) — the complete edition on Agensi.io. https://www.agensi.io/skills/oyen-stick-figure-shorts-claude-muse-ai-chatgpt-gemini
- **Animated Short Film Studio — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — make a vertical 9:16 animated short film from a raw idea to a finished MP4: character sheets, story bible, keyframes, shot plans, Indonesian TTS narration, ffmpeg assembly. https://github.com/shadowxrimuru/Animated-short-film-studio-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **YouTube Chapter Clipper — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — turn a YouTube video into meaningful chapter clips: semantic chapter map, frame-accurate cuts, batch English → Indonesian subtitles, bilingual SRT, burned subtitles. https://github.com/shadowxrimuru/YouTube-chapter-clipper-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **Animated Short Film Studio — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the technical notes (CATATAN-TEKNIS.md) not in the free version. https://www.agensi.io/skills/animated-short-film-studio-claude-muse-ai-chatgpt-gemini-antigravity
- **YouTube Chapter Clipper — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the technical notes (CATATAN-TEKNIS.md) not in the free version. https://www.agensi.io/skills/youtube-chapter-clipper-claude-muse-ai-chatgpt-gemini-antigravity
- **Horror Village Video AI Portrait — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — Indonesian village horror videos in 9:16: 8 characters, 3-layer scenes, jumpscare timing, blood-drip titles, TAMAT ending with aqidah correction. https://github.com/shadowxrimuru/Horror-village-video-ai-portrait-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **Horror Village Video AI Landscape — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — Indonesian village horror videos in 16:9: 8 characters, 3-layer scenes, jumpscare timing, blood-drip titles, TAMAT ending with aqidah correction, for long-form YouTube. https://github.com/shadowxrimuru/Horror-village-video-ai-landscape-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **Horror Village Video AI Portrait — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the complete asset libraries (70 buildings, 7 vegetation, 6 PNG assets) and the complete 107-movement vocabulary. https://www.agensi.io/skills/horror-village-video-ai-portrait
- **Horror Village Video AI Landscape — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the complete asset libraries (70 buildings, 7 vegetation, 6 PNG assets) and the complete 107-movement vocabulary. https://www.agensi.io/skills/horror-village-video-ai-landscape
- **Animated Story Shorts 3D World — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — a ~60 s vertical animated story short in the "2D characters in a colourful 3D world" style, rendered with three.js inside Remotion: Indonesian village world, stickman characters, measured look values, look-match loop. https://github.com/shadowxrimuru/Animated-story-shorts-3d-world-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **Animated Story Shorts 3D World — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the complete audio synthesis system (templates/audio) not in the free version. https://www.agensi.io/skills/animated-story-shorts-3d-world
- **Kinetic Typography Reels — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — kinetic typography reels for Reels and Shorts: Indonesian syllable karaoke, three original WebGL layers, shape-continuity transitions, music from the same timeline, rendered with three.js inside Remotion. https://github.com/shadowxrimuru/Kinetic-typography-reels-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **Kinetic Typography Reels — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the complete audio synthesis system (templates/audio) not in the free version. https://www.agensi.io/skills/kinetic-typography-reels
