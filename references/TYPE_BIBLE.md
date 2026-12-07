# TYPE_BIBLE.md — measured typography values

Every number below was set against the example reel ("Tiga Detik yang
Mengubah Pagi", 1080x1920, 30 fps) and checked frame by frame: the
text must stay readable on a phone at arm's length, the karaoke must
land within 1 frame of the spoken syllable, and no frame may hold more
than 2 lines. Change a value only if you re-check all three.

## Canvas

| Value | Number | Why |
|---|---|---|
| Canvas | 1080x1920, 30 fps | vertical Reels/Shorts |
| Safe margins | 96 px sides, 220 px top/bottom | text never touches the edge or the platform UI |
| Max words / line | 3 | more than 3 words per line reads as a paragraph, not a punch |
| Max lines / frame | 2 | 3 lines at keyword size overflows the safe box |
| Word hold after speech | 6 frames (0.2 s) | text never vanishes the instant a word ends |

## Type scale

| Role | Size | Line height | Font |
|---|---|---|---|
| Keyword (punch word) | 132 px | 1.08 | Archivo Black, fallback Arial Black |
| Body word | 72 px | 1.18 | Inter, fallback Helvetica/Arial |
| Segment label | 40 px, tracked 0.32 em, uppercase | — | Inter |

A punch word is always a keyword (amber, 132 px). All other words are
body (white, 72 px). Mixed sizes share one baseline per line.

## Colour

| Role | Value |
|---|---|
| Base text | #FFFFFF |
| Keyword (punch) | #FFD84D amber |
| Active syllable | #7CE3FF cyan — lights up exactly when spoken |
| Unspoken syllable | rgba(255,255,255,0.55) |
| Outline | #0B0B14, 2 px stroke + 4 px drop shadow |
| Scrim | radial, rgba(5,5,12,0.42) at the edges |

Contrast, computed from the palette hex values (WCAG relative
luminance, background = darkest and lightest end of each gradient):
- base white on dust: 16.0–19.5:1; on ring: 20.2:1
- amber keyword on dust: 11.5–14.1:1
- cyan active syllable on silk: 10.1–12.6:1
- dim (unspoken) syllable on dust: ~6.4:1
All pairs pass WCAG AA (4.5:1) with wide margin. If you change a
layer's palette, re-compute these four pairs before shipping.

## Motion

| Value | Number | Why |
|---|---|---|
| Punch pop | scale 1.00 -> 1.18, peak at 2 frames, decay over 6 frames | a pop you can feel, gone before the next syllable |
| Karaoke tolerance | +/- 1 frame | a highlight 2 frames late reads as a mistake |
| Transition length | 12 frames (0.4 s) | long enough to read as a morph, short enough to keep pace |
| Word speed | 3.5–3.9 words/s | the example runs 3.58; slower feels sleepy, faster is unreadable |
| Syllable speed | ~0.11 s per syllable | the timing generator weights words by syllable count |

## Layers (WebGL)

| Layer | Mood | Palette | Motion |
|---|---|---|---|
| dust | energy, grit | amber dust on #1a1206–#120b04 | 900 particles drift up, 0.25–0.8 m/s |
| silk | calm | indigo #0a1030 -> teal #0e2a3d | two travelling sine waves, 0.55 / 0.38 rad/s |
| ring | focus | violet #0c0a1e, amber/cyan rim | torus rotates 0.35 rad/s, rim hue drifts 0.5 rad/s |

Post: glow 0.45, vignette 0.35, grain OFF (grain quadruples the file
size and turns to mush on platforms — see SKILL.md Gotchas).

## What "measured" means here

These numbers were not copied from any reference video: they were set
by rendering the example reel's stills at 0.5 scale, checking
readability at phone distance, and adjusting until all three checks
above passed. They are the starting point for your reels, not a law —
but if you change one, re-run the three checks.
