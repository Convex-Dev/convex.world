"use client";

import { useEffect, useRef } from "react";
import { readVizPalette, useVizLifecycle } from "@/lib/use-viz-lifecycle";
import styles from "./CposHexAnimation.module.css";

const SVG_NS = "http://www.w3.org/2000/svg";
const VB = 424;
const CX = VB / 2;
const CY = VB / 2;
const GRID = 50;
const DARK_CPOS_BLUE = "#7CA3DC";

// Grid-aligned hexagonal vertex offsets around the central consensus core.
const VERTEX_OFFSETS: readonly [number, number][] = [
  [0, -4],
  [4, -2],
  [4, 2],
  [0, 4],
  [-4, 2],
  [-4, -2],
];

interface Pt {
  x: number;
  y: number;
}

const CENTER: Pt = { x: CX, y: CY };
const VERTICES: readonly Pt[] = VERTEX_OFFSETS.map(([dx, dy]) => ({
  x: CX + dx * GRID,
  y: CY + dy * GRID,
}));
const POLYGON_POINTS = VERTICES.map((v) => `${v.x},${v.y}`).join(" ");

// Directed gossip links around the hexagon so every peer both sends and receives.
const GOSSIP_SEQUENCE: readonly [number, number][] = [
  [0, 1],
  [2, 3],
  [4, 5],
  [1, 2],
  [3, 4],
  [5, 0],
  [1, 0],
  [3, 2],
  [5, 4],
  [2, 1],
  [4, 3],
  [0, 5],
];

const GOSSIP_DURATION = 1.4;
const GOSSIP_INTERVAL = 0.5;
const SIGNAL_RADIUS = 2.5;

const SPOKE_DURATION = 1.0;
const SPOKE_INTERVAL = 0.8;
const SPOKE_SIGNAL_RADIUS = 2;

const CYCLE_PERIOD = 6.0;
const INITIAL_SIM_TIME = CYCLE_PERIOD * 0.5;
const REDUCED_MOTION_TIME = CYCLE_PERIOD * 0.65;
const NODE_BASE_R = 4;
const NODE_MAX_R = 6;
const CENTER_BASE_R = 5;
const CENTER_MAX_R = 8;

interface GossipSignal {
  fromIdx: number;
  toIdx: number;
  startTime: number;
}

interface SpokeSignal {
  peerIdx: number;
  inward: boolean;
  startTime: number;
}

interface CposTheme {
  outlineColor: string;
  outlineOpacity: number;
  spokeColor: string;
  spokeOpacity: number;
  peerColor: string;
  centerColor: string;
  signalColor: string;
  peerBaseOpacity: number;
  peerRangeOpacity: number;
  peerWaveOpacity: number;
  centerBaseOpacity: number;
  centerRangeOpacity: number;
  gossipPeakOpacity: number;
  spokePeakOpacity: number;
}

interface SimState {
  simTime: number;
  nextGossip: number;
  gossipIdx: number;
  nextSpoke: number;
  spokeIdx: number;
  signals: GossipSignal[];
  signalEls: SVGCircleElement[];
  spokeSignals: SpokeSignal[];
  spokeEls: SVGCircleElement[];
  pool: SVGCircleElement[];
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function convergenceAt(elapsed: number): number {
  const cyclePhase = (elapsed % CYCLE_PERIOD) / CYCLE_PERIOD;
  if (cyclePhase < 0.6) return Math.pow(cyclePhase / 0.6, 1.5);
  if (cyclePhase < 0.75) return 1.0;
  return 1.0 - Math.pow((cyclePhase - 0.75) / 0.25, 2);
}

function resolveCposTheme(el: Element | null): CposTheme {
  const palette = readVizPalette(el);
  const forcedColors = window.matchMedia("(forced-colors: active)").matches;
  const highContrast = window.matchMedia("(prefers-contrast: more)").matches;
  const boost = highContrast ? 0.14 : 0;

  if (forcedColors) {
    return {
      outlineColor: "CanvasText",
      outlineOpacity: 0.75,
      spokeColor: "CanvasText",
      spokeOpacity: 0.55,
      peerColor: "CanvasText",
      centerColor: "Highlight",
      signalColor: "Highlight",
      peerBaseOpacity: 0.65,
      peerRangeOpacity: 0.35,
      peerWaveOpacity: 0.1,
      centerBaseOpacity: 0.7,
      centerRangeOpacity: 0.3,
      gossipPeakOpacity: 1,
      spokePeakOpacity: 0.9,
    };
  }

  if (palette.isLight) {
    return {
      outlineColor: palette.inkPrimary,
      outlineOpacity: Math.min(0.28 + boost, 1),
      spokeColor: palette.inkPrimary,
      spokeOpacity: Math.min(0.18 + boost, 1),
      peerColor: palette.inkPrimary,
      centerColor: palette.inkStrong,
      signalColor: palette.inkPrimary,
      peerBaseOpacity: Math.min(0.42 + boost, 1),
      peerRangeOpacity: 0.48,
      peerWaveOpacity: 0.16,
      centerBaseOpacity: Math.min(0.36 + boost, 1),
      centerRangeOpacity: 0.58,
      gossipPeakOpacity: Math.min(0.84 + boost, 1),
      spokePeakOpacity: Math.min(0.6 + boost, 1),
    };
  }

  return {
    outlineColor: palette.inkMuted,
    outlineOpacity: Math.min(0.2 + boost, 1),
    spokeColor: palette.inkMuted,
    spokeOpacity: Math.min(0.14 + boost, 1),
    peerColor: DARK_CPOS_BLUE,
    centerColor: DARK_CPOS_BLUE,
    signalColor: DARK_CPOS_BLUE,
    peerBaseOpacity: Math.min(0.3 + boost, 1),
    peerRangeOpacity: 0.5,
    peerWaveOpacity: 0.2,
    centerBaseOpacity: Math.min(0.22 + boost, 1),
    centerRangeOpacity: 0.68,
    gossipPeakOpacity: Math.min(0.72 + boost, 1),
    spokePeakOpacity: Math.min(0.48 + boost, 1),
  };
}

export default function CposHexAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);
  const outlineRef = useRef<SVGPolygonElement>(null);
  const spokesGroupRef = useRef<SVGGElement>(null);
  const peersGroupRef = useRef<SVGGElement>(null);
  const centerRef = useRef<SVGCircleElement>(null);
  const signalsGroupRef = useRef<SVGGElement>(null);
  const simRef = useRef<SimState | null>(null);
  const { shouldAnimate, reduceMotion, themeTick } = useVizLifecycle(containerRef);

  useEffect(() => {
    const signalsGroup = signalsGroupRef.current;
    if (!signalsGroup) return;

    simRef.current = {
      simTime: INITIAL_SIM_TIME,
      nextGossip: INITIAL_SIM_TIME + 0.1,
      gossipIdx: 0,
      nextSpoke: INITIAL_SIM_TIME + 0.35,
      spokeIdx: 0,
      signals: [],
      signalEls: [],
      spokeSignals: [],
      spokeEls: [],
      pool: [],
    };

    return () => {
      signalsGroup.replaceChildren();
      simRef.current = null;
    };
  }, []);

  useEffect(() => {
    const sim = simRef.current;
    const outline = outlineRef.current;
    const spokesGroup = spokesGroupRef.current;
    const peersGroup = peersGroupRef.current;
    const centerEl = centerRef.current;
    const signalsGroup = signalsGroupRef.current;
    if (!sim || !outline || !spokesGroup || !peersGroup || !centerEl || !signalsGroup) return;

    const theme = resolveCposTheme(containerRef.current);
    const spokeEls = Array.from(spokesGroup.children) as SVGLineElement[];
    const peerEls = Array.from(peersGroup.children) as SVGCircleElement[];

    outline.setAttribute("stroke", theme.outlineColor);
    outline.setAttribute("stroke-opacity", theme.outlineOpacity.toFixed(3));
    for (const spoke of spokeEls) {
      spoke.setAttribute("stroke", theme.spokeColor);
      spoke.setAttribute("stroke-opacity", theme.spokeOpacity.toFixed(3));
    }
    for (const peer of peerEls) {
      peer.setAttribute("fill", theme.peerColor);
    }
    centerEl.setAttribute("fill", theme.centerColor);
    for (const el of sim.signalEls) el.setAttribute("fill", theme.signalColor);
    for (const el of sim.spokeEls) el.setAttribute("fill", theme.signalColor);
    for (const el of sim.pool) el.setAttribute("fill", theme.signalColor);

    const getSignalEl = (r: number): SVGCircleElement => {
      const pooled = sim.pool.pop();
      if (pooled) {
        pooled.setAttribute("r", String(r));
        pooled.setAttribute("fill", theme.signalColor);
        return pooled;
      }
      const el = document.createElementNS(SVG_NS, "circle");
      el.setAttribute("r", String(r));
      el.setAttribute("fill", theme.signalColor);
      signalsGroup.appendChild(el);
      return el;
    };

    const clearInFlightSignals = () => {
      while (sim.signalEls.length > 0) {
        const el = sim.signalEls.pop();
        if (el) {
          el.setAttribute("opacity", "0");
          sim.pool.push(el);
        }
      }
      sim.signals.length = 0;

      while (sim.spokeEls.length > 0) {
        const el = sim.spokeEls.pop();
        if (el) {
          el.setAttribute("opacity", "0");
          sim.pool.push(el);
        }
      }
      sim.spokeSignals.length = 0;
    };

    const renderFrame = (elapsed: number, advanceSignals: boolean) => {
      const convergence = convergenceAt(elapsed);

      for (let i = 0; i < peerEls.length; i++) {
        const peerPhase = Math.sin(elapsed * 1.5 + i * 1.047) * (1 - convergence);
        const brightness = clamp01(
          theme.peerBaseOpacity +
            theme.peerRangeOpacity * convergence +
            theme.peerWaveOpacity * peerPhase,
        );
        const r = NODE_BASE_R + (NODE_MAX_R - NODE_BASE_R) * convergence;
        peerEls[i].setAttribute("r", r.toFixed(2));
        peerEls[i].setAttribute("fill-opacity", brightness.toFixed(3));
      }

      const centerBrightness = clamp01(
        theme.centerBaseOpacity + theme.centerRangeOpacity * convergence,
      );
      const centerR = CENTER_BASE_R + (CENTER_MAX_R - CENTER_BASE_R) * convergence;
      centerEl.setAttribute("r", centerR.toFixed(2));
      centerEl.setAttribute("fill-opacity", centerBrightness.toFixed(3));

      if (!advanceSignals) return;

      const gossipRate = GOSSIP_INTERVAL * (1.2 - 0.7 * convergence);
      while (elapsed >= sim.nextGossip) {
        const [fromIdx, toIdx] = GOSSIP_SEQUENCE[sim.gossipIdx % GOSSIP_SEQUENCE.length];
        sim.signals.push({ fromIdx, toIdx, startTime: sim.nextGossip });
        sim.signalEls.push(getSignalEl(SIGNAL_RADIUS));
        sim.gossipIdx++;
        sim.nextGossip += gossipRate;
      }

      for (let i = sim.signals.length - 1; i >= 0; i--) {
        const sig = sim.signals[i];
        const t = (elapsed - sig.startTime) / GOSSIP_DURATION;
        if (t >= 1) {
          sim.signalEls[i].setAttribute("opacity", "0");
          sim.pool.push(sim.signalEls[i]);
          const last = sim.signals.length - 1;
          if (i < last) {
            sim.signals[i] = sim.signals[last];
            sim.signalEls[i] = sim.signalEls[last];
          }
          sim.signals.pop();
          sim.signalEls.pop();
          continue;
        }
        const ease = 1 - Math.pow(1 - t, 3);
        const from = VERTICES[sig.fromIdx];
        const to = VERTICES[sig.toIdx];
        const x = from.x + (to.x - from.x) * ease;
        const y = from.y + (to.y - from.y) * ease;
        const opacity = Math.min(t * 5, 1) * Math.min((1 - t) * 4, 1) * theme.gossipPeakOpacity;
        sim.signalEls[i].setAttribute("cx", x.toFixed(1));
        sim.signalEls[i].setAttribute("cy", y.toFixed(1));
        sim.signalEls[i].setAttribute("opacity", Math.max(opacity, 0).toFixed(3));
      }

      while (elapsed >= sim.nextSpoke) {
        const peerIdx = sim.spokeIdx % 6;
        const inward = convergence < 0.8;
        sim.spokeSignals.push({ peerIdx, inward, startTime: sim.nextSpoke });
        sim.spokeEls.push(getSignalEl(SPOKE_SIGNAL_RADIUS));
        sim.spokeIdx++;
        sim.nextSpoke += SPOKE_INTERVAL;
      }

      for (let i = sim.spokeSignals.length - 1; i >= 0; i--) {
        const sig = sim.spokeSignals[i];
        const t = (elapsed - sig.startTime) / SPOKE_DURATION;
        if (t >= 1) {
          sim.spokeEls[i].setAttribute("opacity", "0");
          sim.pool.push(sim.spokeEls[i]);
          const last = sim.spokeSignals.length - 1;
          if (i < last) {
            sim.spokeSignals[i] = sim.spokeSignals[last];
            sim.spokeEls[i] = sim.spokeEls[last];
          }
          sim.spokeSignals.pop();
          sim.spokeEls.pop();
          continue;
        }
        const ease = 1 - Math.pow(1 - t, 3);
        const peer = VERTICES[sig.peerIdx];
        const fromPt = sig.inward ? peer : CENTER;
        const toPt = sig.inward ? CENTER : peer;
        const x = fromPt.x + (toPt.x - fromPt.x) * ease;
        const y = fromPt.y + (toPt.y - fromPt.y) * ease;
        const opacity = Math.min(t * 5, 1) * Math.min((1 - t) * 3, 1) * theme.spokePeakOpacity;
        sim.spokeEls[i].setAttribute("cx", x.toFixed(1));
        sim.spokeEls[i].setAttribute("cy", y.toFixed(1));
        sim.spokeEls[i].setAttribute("opacity", Math.max(opacity, 0).toFixed(3));
      }
    };

    if (reduceMotion) {
      clearInFlightSignals();
      renderFrame(REDUCED_MOTION_TIME, false);
      return;
    }

    renderFrame(sim.simTime, false);
    if (!shouldAnimate) return;

    let rafId = 0;
    let lastTime = performance.now() / 1000;

    const tick = (nowMs: number) => {
      const now = nowMs / 1000;
      const dt = Math.min(Math.max(now - lastTime, 0), 0.05);
      lastTime = now;
      sim.simTime += dt;

      renderFrame(sim.simTime, true);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldAnimate, reduceMotion, themeTick]);

  const initialConv = convergenceAt(INITIAL_SIM_TIME);
  const initialPeerR = Number((NODE_BASE_R + (NODE_MAX_R - NODE_BASE_R) * initialConv).toFixed(2));
  const initialCenterR = Number(
    (CENTER_BASE_R + (CENTER_MAX_R - CENTER_BASE_R) * initialConv).toFixed(2),
  );

  return (
    <div ref={containerRef} className={styles.root}>
      <svg
        viewBox={`0 0 ${VB} ${VB}`}
        className={styles.svg}
        role="img"
        aria-label="Hexagonal diagram of Convergent Proof of Stake: six peer nodes exchanging gossip signals along edges and converging with the central consensus state."
        xmlns={SVG_NS}
      >
        <polygon
          ref={outlineRef}
          points={POLYGON_POINTS}
          className={styles.outline}
          strokeWidth="1"
          fill="none"
        />

        <g ref={spokesGroupRef}>
          {VERTICES.map((v, i) => (
            <line
              key={`spoke-${i}`}
              x1={v.x}
              y1={v.y}
              x2={CENTER.x}
              y2={CENTER.y}
              className={styles.spoke}
              strokeWidth="0.75"
            />
          ))}
        </g>

        <g ref={peersGroupRef}>
          {VERTICES.map((v, i) => (
            <circle
              key={`peer-${i}`}
              cx={v.x}
              cy={v.y}
              r={initialPeerR}
              className={styles.peer}
            />
          ))}
        </g>

        <circle
          ref={centerRef}
          cx={CENTER.x}
          cy={CENTER.y}
          r={initialCenterR}
          className={styles.center}
        />

        <g ref={signalsGroupRef} />
      </svg>
    </div>
  );
}
