"use client";

import { useEffect, useRef } from "react";
import { readVizPalette, useVizLifecycle } from "@/lib/use-viz-lifecycle";
import styles from "./LatticeDotsGrid.module.css";

const SVG_NS = "http://www.w3.org/2000/svg";
const VB = 400;
const CX = VB / 2;
const CY = VB / 2;
const GRID_HALF = 6;
const STEP = 31;
const MAX_DIST = 6.15;
const DARK_DOT_BLUE = "#7CA3DC";

// Radial wave dynamics matching the propagating lattice pulse.
const WAVE_SPEED = 1.6;
const WAVE_NUMBER = 1.0;
const EXPANSION_SPEED = WAVE_SPEED / WAVE_NUMBER;
const SCALE_MIN = 0.3;
const SCALE_MAX = 1.55;
const OPACITY_MIN = 0.0;
const OPACITY_MAX = 1.0;

// Base radius and opacity fall off radially from the central nucleus.
const RADIUS_CENTER = 5.4;
const RADIUS_EDGE = 1.6;
const OPACITY_CENTER = 0.85;
const OPACITY_EDGE = 0.22;

// Start in steady-state propagation so frame 0 and reduced motion show a full ripple.
const INITIAL_ELAPSED = (3 * Math.PI) / WAVE_SPEED;

interface DotSpec {
  id: string;
  cx: number;
  cy: number;
  dist: number;
  baseRadius: number;
  baseOpacity: number;
}

interface DotTheme {
  dotColor: string;
  opacityBoost: number;
  opacityScale: number;
}

function lerp(a: number, b: number, t: number): number {
  const k = Math.min(Math.max(t, 0), 1);
  return a + (b - a) * k;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

const DOTS: readonly DotSpec[] = (() => {
  const list: DotSpec[] = [];
  for (let gx = -GRID_HALF; gx <= GRID_HALF; gx++) {
    for (let gy = -GRID_HALF; gy <= GRID_HALF; gy++) {
      const dist = Math.hypot(gx, gy);
      if (dist > MAX_DIST) continue;
      const t = dist / MAX_DIST;
      // Soft radial envelope dissolves the perimeter without a hard rectangular edge.
      const edgeFade = 1 - smoothstep(4.6, MAX_DIST + 0.25, dist);
      list.push({
        id: `${gx},${gy}`,
        cx: CX + gx * STEP,
        cy: CY + gy * STEP,
        dist,
        baseRadius: lerp(RADIUS_CENTER, RADIUS_EDGE, t),
        baseOpacity: lerp(OPACITY_CENTER, OPACITY_EDGE, t) * edgeFade,
      });
    }
  }
  return list;
})();

function dotStateAt(dot: DotSpec, elapsed: number, opacityScale: number, opacityBoost: number) {
  const localTime = elapsed - dot.dist / EXPANSION_SPEED;
  if (localTime <= 0) {
    return { r: dot.baseRadius * SCALE_MIN, opacity: 0 };
  }
  const wave = (-Math.cos(localTime * WAVE_SPEED) + 1) / 2;
  const scale = SCALE_MIN + wave * (SCALE_MAX - SCALE_MIN);
  const rawOpacity = dot.baseOpacity * (OPACITY_MIN + wave * (OPACITY_MAX - OPACITY_MIN));
  const opacity = rawOpacity > 0.01 ? Math.min(rawOpacity * opacityScale + opacityBoost, 1) : 0;
  return { r: dot.baseRadius * scale, opacity };
}

function resolveDotTheme(el: Element | null): DotTheme {
  const palette = readVizPalette(el);
  const forcedColors = window.matchMedia("(forced-colors: active)").matches;
  const highContrast = window.matchMedia("(prefers-contrast: more)").matches;

  if (forcedColors) {
    return {
      dotColor: "CanvasText",
      opacityBoost: 0.2,
      opacityScale: 1,
    };
  }

  if (palette.isLight) {
    return {
      dotColor: palette.inkPrimary,
      opacityBoost: highContrast ? 0.12 : 0,
      opacityScale: 1.05,
    };
  }

  return {
    dotColor: DARK_DOT_BLUE,
    opacityBoost: highContrast ? 0.12 : 0,
    opacityScale: 1,
  };
}

export default function LatticeDotsGrid() {
  const containerRef = useRef<HTMLDivElement>(null);
  const dotsGroupRef = useRef<SVGGElement>(null);
  const elapsedRef = useRef(INITIAL_ELAPSED);
  const { shouldAnimate, reduceMotion, themeTick } = useVizLifecycle(containerRef);

  useEffect(() => {
    const group = dotsGroupRef.current;
    if (!group) return;

    const theme = resolveDotTheme(containerRef.current);
    const circleEls = Array.from(group.children) as SVGCircleElement[];

    for (let i = 0; i < circleEls.length; i++) {
      circleEls[i].setAttribute("fill", theme.dotColor);
    }

    const renderFrame = (elapsed: number) => {
      for (let i = 0; i < DOTS.length; i++) {
        const el = circleEls[i];
        if (!el) continue;
        const { r, opacity } = dotStateAt(DOTS[i], elapsed, theme.opacityScale, theme.opacityBoost);
        el.setAttribute("r", r.toFixed(2));
        el.setAttribute("fill-opacity", opacity.toFixed(3));
      }
    };

    renderFrame(reduceMotion ? INITIAL_ELAPSED : elapsedRef.current);

    if (!shouldAnimate) return;

    let rafId = 0;
    let lastTime = performance.now() / 1000;

    const tick = (nowMs: number) => {
      const now = nowMs / 1000;
      const dt = Math.min(Math.max(now - lastTime, 0), 0.05);
      lastTime = now;
      elapsedRef.current += dt;

      renderFrame(elapsedRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldAnimate, reduceMotion, themeTick]);

  return (
    <div ref={containerRef} className={styles.root}>
      <svg
        viewBox={`0 0 ${VB} ${VB}`}
        className={styles.svg}
        role="img"
        aria-label="Grid of lattice dots undulating outward in a continuous radial wave from the central nucleus."
        xmlns={SVG_NS}
      >
        <g ref={dotsGroupRef}>
          {DOTS.map((dot) => {
            const initial = dotStateAt(dot, INITIAL_ELAPSED, 1, 0);
            return (
              <circle
                key={dot.id}
                cx={dot.cx}
                cy={dot.cy}
                r={Number(initial.r.toFixed(2))}
                fillOpacity={Number(initial.opacity.toFixed(3))}
                className={styles.dot}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}
