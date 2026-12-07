// Kinetic.tsx — the kinetic reel composition (1080x1920, 30 fps).
//
// Two layers, composited in the browser:
//   1. WebGL background — one of the three layers in layers.ts
//      (dust / silk / ring), rendered through the post pass in post.ts.
//      Imperative three.js: the renderer and the three layer scenes are
//      created once in useEffect; every frame, update(frame) + the post
//      pass render from the CURRENT Remotion frame only (never wall
//      clock), so stills and video agree exactly. The draw runs inside
//      a delayRender/continueRender pair so Remotion waits for it.
//   2. DOM text foreground — syllable karaoke in pure React. The active
//      syllable lights up the instant it is spoken; punch words pop
//      1.18x and decay over 6 frames; segment changes run through a
//      shape-continuity transition (transitions.ts).
//
// FLAT / PREVIEW MODE — the value-add for GPU-less machines:
//   * `flat: true` prop, or PREVIEW=1 in the environment, skips WebGL
//     entirely and paints the layer's CSS gradient instead. A 540x960
//     preview still renders in seconds; check the look there first.
//   * If WebGL context creation throws, the component falls back to
//     flat mode by itself and keeps rendering (never a black frame).
//   * Pixel parameters scale with height / 1920 (TYPE_SCALE), so a
//     preview still grades exactly like the master.

import { useEffect, useRef, useState } from 'react';
import type { FC, ReactElement } from 'react';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import * as THREE from 'three';

import { createLayer, layerBackground } from './layers';
import type { LayerHandle, LayerKind } from './layers';
import { createPostPass, POST_DEFAULTS } from './post';
import type { PostOptions } from './post';
import {
  FONT_STACK,
  TYPE_COLORS,
  TYPE_SCALE,
  activeSyllable,
  kineticLines,
  punchEase,
  secToFrame,
} from './type';
import {
  SEGMENTS,
  SYLLABLES,
  TOTAL_FRAMES,
  WORDS,
  segmentAt,
  wordsAtFrame,
} from './timeline';
import { TRANSITION_FRAMES, transitionTransform } from './transitions';
import type { WordTiming } from './type';

export interface KineticProps {
  /** Skip WebGL, paint the CSS gradient instead. Default false. */
  flat?: boolean;
  /** Post options. Default POST_DEFAULTS (glow 0.45, vignette 0.35, grain off). */
  post?: PostOptions;
}

const LAYER_ORDER: LayerKind[] = ['dust', 'silk', 'ring'];

export const Kinetic: FC<KineticProps> = (props) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const [handle] = useState(() => delayRender('kinetic-webgl'));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const layersRef = useRef<Partial<Record<LayerKind, LayerHandle>>>({});
  const postRef = useRef<ReturnType<typeof createPostPass> | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const flat =
    props.flat === true ||
    webglFailed ||
    (typeof process !== 'undefined' && process.env.PREVIEW === '1');

  // Create the renderer + layers once.
  useEffect(() => {
    if (flat) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
      });
      renderer.setSize(width, height, false);
      renderer.setPixelRatio(1);
      rendererRef.current = renderer;
      for (const kind of LAYER_ORDER) {
        layersRef.current[kind] = createLayer(kind);
      }
      postRef.current = createPostPass(width, height);
    } catch {
      // Never a black frame: fall back to the CSS gradient.
      setWebglFailed(true);
    }
    return () => {
      for (const kind of LAYER_ORDER) layersRef.current[kind]?.dispose();
      postRef.current?.dispose();
      rendererRef.current?.dispose();
      rendererRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flat]);

  // Draw the current frame, then release the render gate.
  useEffect(() => {
    if (flat) {
      continueRender(handle);
      return;
    }
    const renderer = rendererRef.current;
    const seg = segmentAt(frame);
    const layer = layersRef.current[seg.layer];
    if (renderer && layer && postRef.current) {
      layer.update(frame);
      postRef.current.render(
        renderer,
        layer.scene,
        layer.camera,
        frame,
        props.post ?? POST_DEFAULTS,
      );
    }
    continueRender(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, flat]);

  const seg = segmentAt(frame);
  const visible = wordsAtFrame(frame);
  const segIndex = SEGMENTS.findIndex((s) => s.id === seg.id);
  const inTransition =
    segIndex > 0 && frame - seg.startFrame < TRANSITION_FRAMES;
  const trans = inTransition
    ? transitionTransform(seg.transition, frame, seg.startFrame)
    : null;

  const incoming = visible.filter((w) => w.segment === seg.id);
  const outgoing = inTransition
    ? visible.filter((w) => w.segment !== seg.id)
    : [];

  return (
    <AbsoluteFill
      style={{ background: flat ? layerBackground(seg.layer) : '#05050c' }}
    >
      {!flat && (
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
      )}
      {/* scrim so text stays readable over the brightest layer moments */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 50% 55%, transparent 45%, ${TYPE_COLORS.scrim} 100%)`,
        }}
      />
      {trans && trans.dotRadius > 0 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '52%',
            width: trans.dotRadius * 2,
            height: trans.dotRadius * 2,
            marginLeft: -trans.dotRadius,
            marginTop: -trans.dotRadius,
            borderRadius: '50%',
            background: TYPE_COLORS.keyword,
            opacity: 0.9,
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: `${TYPE_SCALE.marginTop}px ${TYPE_SCALE.marginX}px ${TYPE_SCALE.marginBottom}px`,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONT_STACK.body,
            fontSize: TYPE_SCALE.labelPx,
            letterSpacing: `${TYPE_SCALE.labelPx * TYPE_SCALE.labelTracking}px`,
            color: TYPE_COLORS.dim,
            marginBottom: 28,
            textTransform: 'uppercase',
          }}
        >
          {seg.name}
        </div>
        {outgoing.length > 0 && trans && (
          <TextGroup
            words={outgoing}
            frame={frame}
            scale={trans.outScale}
            opacity={trans.outOpacity}
            x={trans.outX}
          />
        )}
        <TextGroup
          words={incoming}
          frame={frame}
          scale={trans ? trans.inScale : 1}
          opacity={trans ? trans.inOpacity : 1}
          x={trans ? trans.inX : 0}
        />
      </div>
      {/* frame counter for QA stills (small, corner, never in the master —
          remove by setting showFrameCounter false in a fork) */}
      <div
        style={{
          position: 'absolute',
          right: 16,
          bottom: 12,
          fontFamily: FONT_STACK.body,
          fontSize: 22,
          color: 'rgba(255,255,255,0.35)',
        }}
      >
        {frame}/{TOTAL_FRAMES}
      </div>
    </AbsoluteFill>
  );
};

function TextGroup(props: {
  words: WordTiming[];
  frame: number;
  scale: number;
  opacity: number;
  x: number;
}): ReactElement {
  const { words, frame, scale, opacity, x } = props;
  const time = frame / 30;
  const lines = kineticLines(words.map((w) => w.word));
  // Map line -> the WordTiming objects it holds (same order as words),
  // keeping each word's global index so React keys stay unique even
  // when the same word appears twice in one reel.
  let cursor = 0;
  const lineWords: { word: WordTiming; key: string }[][] = lines.map((line) => {
    const ws = words.slice(cursor, cursor + line.length).map((w, k) => ({
      word: w,
      key: `${WORDS.indexOf(w)}-${cursor + k}`,
    }));
    cursor += line.length;
    return ws;
  });
  return (
    <div
      style={{
        transform: `translateX(${x}px) scale(${scale})`,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
      }}
    >
      {lineWords.map((line, li) => (
        <div
          key={li}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'baseline',
            gap: '0.28em',
            lineHeight: TYPE_SCALE.keywordLineHeight,
          }}
        >
          {line.map(({ word: w, key }) => (
            <Word key={key} word={w} time={time} frame={frame} />
          ))}
        </div>
      ))}
    </div>
  );
}

function Word(props: {
  word: WordTiming;
  time: number;
  frame: number;
}): ReactElement {
  const { word, time, frame } = props;
  const wordIndex = WORDS.indexOf(word);
  const active = activeSyllable(wordIndex, word, SYLLABLES, time);
  const framesSincePunch = frame - secToFrame(word.start);
  const pop =
    word.punch && framesSincePunch >= 0
      ? 1 + (TYPE_SCALE.punchScale - 1) * punchEase(framesSincePunch)
      : 1;
  const isKeyword = word.punch;
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: isKeyword ? FONT_STACK.keyword : FONT_STACK.body,
        fontWeight: isKeyword ? 900 : 700,
        fontSize: isKeyword ? TYPE_SCALE.keywordPx : TYPE_SCALE.bodyPx,
        lineHeight: TYPE_SCALE.keywordLineHeight,
        color: isKeyword ? TYPE_COLORS.keyword : TYPE_COLORS.base,
        transform: `scale(${pop})`,
        transformOrigin: '50% 80%',
        textShadow: `0 0 0 ${TYPE_COLORS.outline}, 0 4px 0 ${TYPE_COLORS.outline}, 0 0 32px rgba(0,0,0,0.55)`,
        WebkitTextStroke: `2px ${TYPE_COLORS.outline}`,
      }}
    >
      {word.syllables.map((syl, k) => {
        const spoken = k <= active;
        const isActive = k === active;
        return (
          <span
            key={k}
            style={{
              color: isActive
                ? TYPE_COLORS.accent
                : spoken
                  ? word.punch
                    ? TYPE_COLORS.keyword
                    : TYPE_COLORS.base
                  : TYPE_COLORS.dim,
              transition: 'color 60ms linear',
            }}
          >
            {syl}
          </span>
        );
      })}
    </span>
  );
}
