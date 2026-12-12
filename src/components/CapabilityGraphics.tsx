"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { hexPath, SQRT3 } from "@/lib/hex";
import { useVizLifecycle } from "@/lib/use-viz-lifecycle";
import styles from "./CapabilityGraphics.module.css";

const CONSENSUS_CX = 100;
const CONSENSUS_CY = 100;
const CONSENSUS_RING_R = 68;
const CONSENSUS_CORE_R = 22;
const CONSENSUS_RING_HEX = hexPath(CONSENSUS_RING_R);
const CONSENSUS_CORE_HEX = hexPath(CONSENSUS_CORE_R);
const CONSENSUS_INNER_HEX = hexPath(10);

const CONSENSUS_PEERS: readonly {
  x: number;
  y: number;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
}[] = Array.from({ length: 6 }, (_, i) => {
  const a = ((i * 60 - 90) * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return {
    x: CONSENSUS_CX + cos * CONSENSUS_RING_R,
    y: CONSENSUS_CY + sin * CONSENSUS_RING_R,
    sx: CONSENSUS_CX + cos * (CONSENSUS_RING_R - 8),
    sy: CONSENSUS_CY + sin * (CONSENSUS_RING_R - 8),
    ex: CONSENSUS_CX + cos * (CONSENSUS_CORE_R + 3),
    ey: CONSENSUS_CY + sin * (CONSENSUS_CORE_R + 3),
  };
});

function arcSegmentPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const s = ((startDeg - 90) * Math.PI) / 180;
  const e = ((endDeg - 90) * Math.PI) / 180;
  const x1 = cx + Math.cos(s) * r;
  const y1 = cy + Math.sin(s) * r;
  const x2 = cx + Math.cos(e) * r;
  const y2 = cy + Math.sin(e) * r;
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

// Smooth simultaneous CPoS convergence: 6 equal peers send state inward to one agreed truth.
function ConsensusGraphic() {
  const ref = useRef<SVGSVGElement>(null);
  const pulseRefs = useRef<(SVGCircleElement | null)[]>([]);
  const waveRef = useRef<SVGPathElement>(null);
  const coreGroupRef = useRef<SVGGElement>(null);
  const peerRefs = useRef<(SVGCircleElement | null)[]>([]);
  const spokeRefs = useRef<(SVGLineElement | null)[]>([]);
  const elapsedRef = useRef(0);
  const { shouldAnimate } = useVizLifecycle(ref);

  useEffect(() => {
    const applyLockedStatic = () => {
      for (const dot of pulseRefs.current) {
        if (dot) dot.setAttribute("opacity", "0");
      }
      if (waveRef.current) {
        waveRef.current.setAttribute("opacity", "0.28");
        waveRef.current.setAttribute(
          "transform",
          `translate(${CONSENSUS_CX}, ${CONSENSUS_CY}) scale(1.75)`,
        );
      }
      if (coreGroupRef.current) coreGroupRef.current.dataset.locked = "true";
      for (const peer of peerRefs.current) {
        if (peer) peer.dataset.locked = "true";
      }
      for (const spoke of spokeRefs.current) {
        if (spoke) spoke.dataset.locked = "true";
      }
    };

    if (!shouldAnimate) {
      applyLockedStatic();
      return;
    }

    const cycleSec = 3.2;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsedRef.current = (elapsedRef.current + dt) % cycleSec;
      const p = elapsedRef.current / cycleSec;

      // Phase 1 (0..0.42): peer signals converge inward simultaneously along the 6 spokes.
      // Phase 2 (0.42..0.84): agreed truth locks in consensus green with a quiet hex finality wave.
      // Phase 3 (0.84..1.0): calm pause before the next convergence round.
      const converging = p < 0.42;
      const locked = p >= 0.42 && p < 0.84;

      if (converging) {
        const raw = p / 0.42;
        const eased = 1 - Math.pow(1 - raw, 2.4);
        const dotOpacity = raw < 0.12 ? raw / 0.12 : raw > 0.88 ? (1 - raw) / 0.12 : 1;
        for (let i = 0; i < CONSENSUS_PEERS.length; i++) {
          const dot = pulseRefs.current[i];
          if (!dot) continue;
          const peer = CONSENSUS_PEERS[i];
          const x = peer.sx + (peer.ex - peer.sx) * eased;
          const y = peer.sy + (peer.ey - peer.sy) * eased;
          dot.setAttribute("cx", x.toFixed(1));
          dot.setAttribute("cy", y.toFixed(1));
          dot.setAttribute("opacity", dotOpacity.toFixed(3));
        }
      } else {
        for (const dot of pulseRefs.current) {
          if (dot) dot.setAttribute("opacity", "0");
        }
      }

      if (waveRef.current) {
        if (locked) {
          const wp = Math.min(1, (p - 0.42) / 0.34);
          const easedW = 1 - Math.pow(1 - wp, 2.2);
          const scale = 1.0 + easedW * 1.45;
          const opacity = (1 - wp) * 0.65;
          waveRef.current.setAttribute(
            "transform",
            `translate(${CONSENSUS_CX}, ${CONSENSUS_CY}) scale(${scale.toFixed(3)})`,
          );
          waveRef.current.setAttribute("opacity", opacity.toFixed(3));
        } else {
          waveRef.current.setAttribute("opacity", "0");
        }
      }

      const lockVal = locked ? "true" : "false";
      if (coreGroupRef.current && coreGroupRef.current.dataset.locked !== lockVal) {
        coreGroupRef.current.dataset.locked = lockVal;
      }
      for (const peer of peerRefs.current) {
        if (peer && peer.dataset.locked !== lockVal) peer.dataset.locked = lockVal;
      }
      for (const spoke of spokeRefs.current) {
        if (spoke && spoke.dataset.locked !== lockVal) spoke.dataset.locked = lockVal;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldAnimate]);

  return (
    <svg ref={ref} viewBox="0 0 200 200" className={styles.svg} aria-hidden="true">
      <g transform={`translate(${CONSENSUS_CX}, ${CONSENSUS_CY})`}>
        <path d={CONSENSUS_RING_HEX} className={styles.consensusRing} />
      </g>

      {CONSENSUS_PEERS.map((peer, i) => (
        <line
          key={`spoke-${i}`}
          ref={(el) => {
            spokeRefs.current[i] = el;
          }}
          x1={peer.sx.toFixed(1)}
          y1={peer.sy.toFixed(1)}
          x2={peer.ex.toFixed(1)}
          y2={peer.ey.toFixed(1)}
          className={styles.consensusSpoke}
          data-locked="true"
        />
      ))}

      <path
        ref={waveRef}
        d={CONSENSUS_CORE_HEX}
        transform={`translate(${CONSENSUS_CX}, ${CONSENSUS_CY}) scale(1.75)`}
        opacity="0.28"
        className={styles.consensusWave}
      />

      {CONSENSUS_PEERS.map((peer, i) => (
        <circle
          key={`pulse-${i}`}
          ref={(el) => {
            pulseRefs.current[i] = el;
          }}
          cx={peer.sx.toFixed(1)}
          cy={peer.sy.toFixed(1)}
          r={2.8}
          opacity="0"
          className={styles.consensusPulse}
        />
      ))}

      {CONSENSUS_PEERS.map((peer, i) => (
        <circle
          key={`peer-${i}`}
          ref={(el) => {
            peerRefs.current[i] = el;
          }}
          cx={peer.x.toFixed(1)}
          cy={peer.y.toFixed(1)}
          r={5.5}
          className={styles.consensusPeer}
          data-locked="true"
        />
      ))}

      <g
        ref={coreGroupRef}
        transform={`translate(${CONSENSUS_CX}, ${CONSENSUS_CY})`}
        className={styles.consensusCoreGroup}
        data-locked="true"
      >
        <path d={CONSENSUS_CORE_HEX} className={styles.consensusCore} />
        <path d={CONSENSUS_INNER_HEX} className={styles.consensusCoreInner} />
      </g>
    </svg>
  );
}

const SCALE_HEX_SIZE = 18.5;
const SCALE_GAP = 0.14;
const SCALE_STEP_X = SQRT3 * SCALE_HEX_SIZE * (1 + SCALE_GAP);
const SCALE_STEP_Y = 1.5 * SCALE_HEX_SIZE * (1 + SCALE_GAP);
const SCALE_CELL_HEX = hexPath(SCALE_HEX_SIZE);
const SCALE_CELL_FACET = hexPath(9.6);

interface ScaleCell {
  id: string;
  x: number;
  y: number;
  band: number;
  ring: number;
}

const SCALE_CELLS: readonly ScaleCell[] = (() => {
  const cells: ScaleCell[] = [];
  for (let r = -2; r <= 2; r++) {
    for (let q = -2; q <= 2; q++) {
      const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      if (ring > 2) continue;
      const x = 100 + (q + r / 2) * SCALE_STEP_X;
      const y = 100 + r * SCALE_STEP_Y;
      // Band 0..4 sweeps across the horizontal lattice axis.
      const band = Math.round(q + r * 0.5 + 2);
      cells.push({ id: `${q},${r}`, x, y, band, ring });
    }
  }
  return cells;
})();

const SCALE_BAND_COUNT = 5;

function ScaleGraphic() {
  const ref = useRef<SVGSVGElement>(null);
  const { shouldAnimate } = useVizLifecycle(ref);
  // Start mid-propagation on frame 0 so the CRDT wave reads immediately.
  const [wave, setWave] = useState(2);

  useEffect(() => {
    if (!shouldAnimate) return;
    const id = setInterval(() => setWave((w) => (w + 1) % SCALE_BAND_COUNT), 560);
    return () => clearInterval(id);
  }, [shouldAnimate]);

  const activeWave = !shouldAnimate ? 2 : wave;
  const leadBand = (activeWave + 1) % SCALE_BAND_COUNT;
  const syncedBand = (activeWave + SCALE_BAND_COUNT - 1) % SCALE_BAND_COUNT;

  return (
    <svg ref={ref} viewBox="0 0 200 200" className={styles.svg} aria-hidden="true">
      {SCALE_CELLS.map((cell) => {
        const isFront = cell.band === activeWave || cell.band === leadBand;
        const isSynced = cell.band === syncedBand || (cell.ring <= 1 && cell.band === activeWave);
        const cellClass = isSynced
          ? `${styles.scaleCell} ${styles.scaleCellSynced}`
          : isFront
            ? `${styles.scaleCell} ${styles.scaleCellLit}`
            : styles.scaleCell;

        return (
          <g key={cell.id} transform={`translate(${cell.x.toFixed(1)}, ${cell.y.toFixed(1)})`}>
            <path d={SCALE_CELL_HEX} className={cellClass} />
            {(isFront || isSynced) && (
              <path
                d={SCALE_CELL_FACET}
                className={isSynced ? styles.scaleFacetSynced : styles.scaleFacetLit}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

const PERF_CX = 90;
const PERF_CY = 96;
const PERF_HUB_HEX = hexPath(7.5);
const PERF_HUB_INNER = hexPath(3.2);

interface PerfTick {
  deg: number;
  major: boolean;
  isPeak: boolean;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const PERF_TICKS: readonly PerfTick[] = Array.from({ length: 19 }, (_, idx) => {
  const deg = -90 + idx * 10;
  const major = deg % 30 === 0;
  const rad = ((deg - 90) * Math.PI) / 180;
  const innerR = major ? 47 : 52;
  const outerR = 57;
  return {
    deg,
    major,
    isPeak: deg >= 50,
    x1: PERF_CX + Math.cos(rad) * innerR,
    y1: PERF_CY + Math.sin(rad) * innerR,
    x2: PERF_CX + Math.cos(rad) * outerR,
    y2: PERF_CY + Math.sin(rad) * outerR,
  };
});

const PERF_OUTER_GUIDE = arcSegmentPath(PERF_CX, PERF_CY, 76, -90, 90);
const PERF_TRACK_ARC = arcSegmentPath(PERF_CX, PERF_CY, 65, -90, 90);
const PERF_ACTIVE_ARC = arcSegmentPath(PERF_CX, PERF_CY, 65, -90, 48);
const PERF_PEAK_ARC = arcSegmentPath(PERF_CX, PERF_CY, 65, 52, 86);

function PerformanceGraphic() {
  const ref = useRef<SVGSVGElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const { shouldAnimate } = useVizLifecycle(ref);
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (!shouldAnimate) {
      if (needleRef.current) {
        needleRef.current.setAttribute("transform", `rotate(70 ${PERF_CX} ${PERF_CY})`);
      }
      return;
    }

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsedRef.current += dt;
      const t = elapsedRef.current;
      // Subtle live throughput oscillation within the 100K+ peak band.
      const angle = 70 + Math.sin(t * 2.1) * 4.5 + Math.sin(t * 4.7) * 1.6;
      if (needleRef.current) {
        needleRef.current.setAttribute(
          "transform",
          `rotate(${angle.toFixed(2)} ${PERF_CX} ${PERF_CY})`,
        );
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldAnimate]);

  return (
    <svg ref={ref} viewBox="0 0 180 160" className={styles.svg} aria-hidden="true">
      <path className={styles.perfGuide} d={PERF_OUTER_GUIDE} />
      <path className={styles.perfTrack} d={PERF_TRACK_ARC} />
      <path className={styles.perfFill} d={PERF_ACTIVE_ARC} />
      <path className={styles.perfPeak} d={PERF_PEAK_ARC} />

      {PERF_TICKS.map((t) => (
        <line
          key={t.deg}
          x1={t.x1.toFixed(1)}
          y1={t.y1.toFixed(1)}
          x2={t.x2.toFixed(1)}
          y2={t.y2.toFixed(1)}
          className={
            t.isPeak
              ? t.major
                ? styles.perfTickPeakMajor
                : styles.perfTickPeak
              : t.major
                ? styles.perfTickMajor
                : styles.perfTickMinor
          }
        />
      ))}

      <line x1="16" y1={PERF_CY} x2="164" y2={PERF_CY} className={styles.perfBaseline} />

      <g ref={needleRef} transform={`rotate(70 ${PERF_CX} ${PERF_CY})`}>
        <polygon
          points={`${PERF_CX - 2.2},${PERF_CY + 12} ${PERF_CX + 2.2},${PERF_CY + 12} ${PERF_CX + 1},${PERF_CY - 51} ${PERF_CX - 1},${PERF_CY - 51}`}
          className={styles.perfNeedle}
        />
      </g>

      <g transform={`translate(${PERF_CX}, ${PERF_CY})`}>
        <path d={PERF_HUB_HEX} className={styles.perfHub} />
        <path d={PERF_HUB_INNER} className={styles.perfHubCore} />
      </g>

      <text className={styles.perfValue} x={PERF_CX} y={142} textAnchor="middle">
        100K+ TPS
      </text>
    </svg>
  );
}

interface ReplExchange {
  command: string;
  result: string;
}

const REPL_HISTORY: readonly ReplExchange[] = [
  { command: "(balance #42)", result: "5000000" },
];

const REPL_LIVE_SEQUENCES: readonly ReplExchange[] = [
  { command: "(balance #12)", result: "1000000" },
  { command: "(+ 100 250)", result: "350" },
  { command: "(conj [1] 2)", result: "[1 2]" },
  { command: "(def fee 50)", result: "50" },
];

function renderLispTokens(source: string): ReactNode {
  const parts = source.split(/([()[\]\s]+)/).filter(Boolean);
  let expectFn = false;

  return parts.map((part, idx) => {
    if (/^\s+$/.test(part)) {
      return <span key={idx}>{part}</span>;
    }
    if (part === "(") {
      expectFn = true;
      return (
        <span key={idx} className={styles.tokPunct}>
          {part}
        </span>
      );
    }
    if (part === ")" || part === "[" || part === "]") {
      expectFn = false;
      return (
        <span key={idx} className={styles.tokPunct}>
          {part}
        </span>
      );
    }
    if (expectFn) {
      expectFn = false;
      return (
        <span key={idx} className={styles.tokFn}>
          {part}
        </span>
      );
    }
    if (/^#\d+$/.test(part)) {
      return (
        <span key={idx} className={styles.tokAddr}>
          {part}
        </span>
      );
    }
    if (/^\d+$/.test(part)) {
      return (
        <span key={idx} className={styles.tokNum}>
          {part}
        </span>
      );
    }
    return (
      <span key={idx} className={styles.tokSym}>
        {part}
      </span>
    );
  });
}

function DeveloperGraphic() {
  const ref = useRef<HTMLDivElement>(null);
  const { shouldAnimate, reduceMotion } = useVizLifecycle(ref);
  // Start with the first live exchange resolved so frame 0 and reduced motion read cleanly.
  const [seqIdx, setSeqIdx] = useState(0);
  const [phase, setPhase] = useState<"typing" | "resolved">("resolved");
  const [typedLen, setTypedLen] = useState(REPL_LIVE_SEQUENCES[0].command.length);
  const [cursorLit, setCursorLit] = useState(true);

  const activeSeq = REPL_LIVE_SEQUENCES[seqIdx];

  useEffect(() => {
    if (!shouldAnimate) return;
    const id = setInterval(() => setCursorLit((v) => !v), 580);
    return () => clearInterval(id);
  }, [shouldAnimate]);

  useEffect(() => {
    if (!shouldAnimate) return;

    if (phase === "resolved") {
      const id = setTimeout(() => {
        setSeqIdx((i) => (i + 1) % REPL_LIVE_SEQUENCES.length);
        setTypedLen(0);
        setPhase("typing");
      }, 3400);
      return () => clearTimeout(id);
    }

    if (typedLen < activeSeq.command.length) {
      const id = setTimeout(() => setTypedLen((n) => n + 1), 52);
      return () => clearTimeout(id);
    }

    const id = setTimeout(() => setPhase("resolved"), 360);
    return () => clearTimeout(id);
  }, [activeSeq.command.length, phase, shouldAnimate, typedLen]);

  const liveCommand = reduceMotion
    ? activeSeq.command
    : phase === "resolved"
      ? activeSeq.command
      : activeSeq.command.slice(0, typedLen);
  const liveResult = reduceMotion || phase === "resolved" ? activeSeq.result : "";

  return (
    <div ref={ref} className={styles.terminal} aria-hidden="true">
      <div className={styles.terminalBody}>
        {REPL_HISTORY.map((entry, idx) => (
          <div key={idx} className={styles.terminalExchange}>
            <div className={styles.terminalLine}>
              <span className={styles.terminalPrompt}>&gt;</span>
              <span className={styles.terminalCode}>{renderLispTokens(entry.command)}</span>
            </div>
            <div className={styles.terminalLine}>
              <span className={styles.terminalPromptResult}>=&gt;</span>
              <span className={styles.terminalResult}>{entry.result}</span>
            </div>
          </div>
        ))}

        <div className={styles.terminalExchange}>
          <div className={styles.terminalLine}>
            <span className={styles.terminalPrompt}>&gt;</span>
            <span className={styles.terminalCode}>
              {renderLispTokens(liveCommand)}
              <span
                className={`${styles.terminalCursor}${
                  reduceMotion || cursorLit ? "" : ` ${styles.terminalCursorDim}`
                }`}
              />
            </span>
          </div>
          <div className={styles.terminalLine}>
            <span className={styles.terminalPromptResult}>{liveResult ? "=>" : "\u00a0"}</span>
            <span className={styles.terminalResult}>{liveResult || "\u00a0"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const AGENT_CX = 100;
const AGENT_CY = 100;
const AGENT_RING_R = 68;
const AGENT_HUB_HEX = hexPath(19);
const AGENT_HUB_FACET = hexPath(11);
const AGENT_HUB_CORE = hexPath(4.5);
const AGENT_NODE_HEX = hexPath(13);
const AGENT_NODE_CORE = hexPath(4.5);

interface AgentNodePoint {
  x: number;
  y: number;
  isHub?: boolean;
}

const AGENT_NODES: readonly AgentNodePoint[] = [
  { x: AGENT_CX, y: AGENT_CY, isHub: true },
  ...Array.from({ length: 6 }, (_, i) => {
    const rad = ((i * 60 - 120) * Math.PI) / 180;
    return {
      x: Number((AGENT_CX + Math.cos(rad) * AGENT_RING_R).toFixed(1)),
      y: Number((AGENT_CY + Math.sin(rad) * AGENT_RING_R).toFixed(1)),
    };
  }),
];

const AGENT_EDGES: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [0, 6],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 1],
];

interface AgentRoute {
  nodes: readonly number[];
  d: string;
  length: number;
}

const AGENT_ROUTES: readonly AgentRoute[] = (
  [
    [1, 0, 4],
    [6, 1, 2, 3],
    [3, 0, 5],
    [5, 6, 1, 0, 2],
  ] as const
).map((nodes) => {
  let length = 0;
  const cmds: string[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const pt = AGENT_NODES[nodes[i]];
    cmds.push(`${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`);
    if (i > 0) {
      const prev = AGENT_NODES[nodes[i - 1]];
      length += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    }
  }
  return { nodes, d: cmds.join(" "), length };
});

function AgenticGraphic() {
  const ref = useRef<SVGSVGElement>(null);
  const pulsePathRef = useRef<SVGPathElement>(null);
  const { shouldAnimate } = useVizLifecycle(ref);
  const [routeIdx, setRouteIdx] = useState(0);

  const route = AGENT_ROUTES[routeIdx];
  const pulseLen = 40;

  useEffect(() => {
    if (!shouldAnimate) return;
    let rafId = 0;
    let last = performance.now();
    let progress = 0;
    const speed = 122;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      progress += dt * speed;
      const totalTravel = route.length + pulseLen * 1.4;

      if (progress >= totalTravel) {
        setRouteIdx((i) => (i + 1) % AGENT_ROUTES.length);
        return;
      }

      if (pulsePathRef.current) {
        pulsePathRef.current.setAttribute("stroke-dashoffset", `${(pulseLen - progress).toFixed(1)}`);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [route.length, routeIdx, shouldAnimate]);

  const activeEndpoints = new Set<number>(
    shouldAnimate
      ? [route.nodes[0], route.nodes[route.nodes.length - 1]]
      : [AGENT_ROUTES[0].nodes[0], AGENT_ROUTES[0].nodes[2], AGENT_ROUTES[1].nodes[0], AGENT_ROUTES[1].nodes[3]],
  );

  return (
    <svg ref={ref} viewBox="0 0 200 200" className={styles.svg} aria-hidden="true">
      {AGENT_EDGES.map(([a, b], idx) => {
        const pa = AGENT_NODES[a];
        const pb = AGENT_NODES[b];
        return (
          <line
            key={idx}
            x1={pa.x}
            y1={pa.y}
            x2={pb.x}
            y2={pb.y}
            className={styles.agentEdge}
          />
        );
      })}

      {shouldAnimate ? (
        <>
          <path d={route.d} className={styles.agentRouteGuide} />
          <path
            ref={pulsePathRef}
            d={route.d}
            className={styles.agentRoutePulse}
            strokeDasharray={`${pulseLen} ${Math.ceil(route.length + pulseLen * 2)}`}
            strokeDashoffset={pulseLen * 0.2}
          />
        </>
      ) : (
        <>
          <path d={AGENT_ROUTES[0].d} className={styles.agentRoutePulse} />
          <path d={AGENT_ROUTES[1].d} className={styles.agentRouteGuideStatic} />
        </>
      )}

      {AGENT_NODES.map((node, idx) => {
        const isActive = activeEndpoints.has(idx);
        if (node.isHub) {
          return (
            <g key={idx} transform={`translate(${node.x}, ${node.y})`}>
              <path d={AGENT_HUB_HEX} className={styles.agentHub} />
              <path d={AGENT_HUB_FACET} className={styles.agentHubFacet} />
              <path d={AGENT_HUB_CORE} className={styles.agentHubCore} />
            </g>
          );
        }
        return (
          <g key={idx} transform={`translate(${node.x}, ${node.y})`}>
            <path
              d={AGENT_NODE_HEX}
              className={`${styles.agentNode}${isActive ? ` ${styles.agentNodeActive}` : ""}`}
            />
            <path
              d={AGENT_NODE_CORE}
              className={`${styles.agentNodeCore}${isActive ? ` ${styles.agentNodeCoreActive}` : ""}`}
            />
          </g>
        );
      })}
    </svg>
  );
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface GlobeProjected {
  x: number;
  y: number;
  z: number;
}

const GLOBE_CX = 100;
const GLOBE_CY = 100;
const GLOBE_RADIUS = 76;
const GLOBE_FOV = 520;
const GLOBE_TILT_X = 0.24;
const GLOBE_NODE_COUNT = 38;
const GLOBE_EDGE_LIMIT = 0.67;
const GLOBE_INITIAL_ROT_Y = 0.56;
const GLOBE_PHI = Math.PI * (3 - Math.sqrt(5));

const GLOBE_UNIT_NODES: readonly Vec3[] = Array.from({ length: GLOBE_NODE_COUNT }, (_, i) => {
  const y = 1 - (i / (GLOBE_NODE_COUNT - 1)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = GLOBE_PHI * i;
  return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
});

const GLOBE_EDGES: readonly (readonly [number, number])[] = (() => {
  const list: [number, number][] = [];
  for (let i = 0; i < GLOBE_NODE_COUNT; i++) {
    for (let j = i + 1; j < GLOBE_NODE_COUNT; j++) {
      const a = GLOBE_UNIT_NODES[i];
      const b = GLOBE_UNIT_NODES[j];
      const dot = a.x * b.x + a.y * b.y + a.z * b.z;
      if (Math.acos(Math.min(1, Math.max(-1, dot))) <= GLOBE_EDGE_LIMIT) {
        list.push([i, j]);
      }
    }
  }
  return list;
})();

const GLOBE_ARCS: readonly (readonly [number, number])[] = [
  [6, 22],
  [12, 31],
];

const GLOBE_HIGHLIGHT_NODES = new Set<number>([6, 12, 22, 31]);

function projectGlobe(rotY: number): { rotated: Vec3[]; projected: GlobeProjected[] } {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(GLOBE_TILT_X);
  const sinX = Math.sin(GLOBE_TILT_X);

  const rotated: Vec3[] = [];
  const projected: GlobeProjected[] = [];

  for (let i = 0; i < GLOBE_NODE_COUNT; i++) {
    const p = GLOBE_UNIT_NODES[i];
    const rx = p.x * cosY + p.z * sinY;
    const rz1 = -p.x * sinY + p.z * cosY;
    const ry = p.y * cosX - rz1 * sinX;
    const rz = p.y * sinX + rz1 * cosX;
    rotated.push({ x: rx, y: ry, z: rz });

    const scale = GLOBE_FOV / (GLOBE_FOV - rz * GLOBE_RADIUS);
    projected.push({
      x: GLOBE_CX + rx * GLOBE_RADIUS * scale,
      y: GLOBE_CY + ry * GLOBE_RADIUS * scale,
      z: rz,
    });
  }

  return { rotated, projected };
}

function greatCirclePath(a: Vec3, b: Vec3, lift: number): { d: string; opacity: number } {
  const midZ = (a.z + b.z) / 2;
  const opacity = midZ < -0.15 ? 0 : Math.min(0.88, ((midZ + 0.15) / 0.55) * 0.88);
  const dot = Math.min(1, Math.max(-1, a.x * b.x + a.y * b.y + a.z * b.z));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);
  const steps = 16;
  const cmds: string[] = [];

  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    let x: number;
    let y: number;
    let z: number;
    if (sinOmega < 0.001) {
      x = a.x + (b.x - a.x) * t;
      y = a.y + (b.y - a.y) * t;
      z = a.z + (b.z - a.z) * t;
    } else {
      const w0 = Math.sin((1 - t) * omega) / sinOmega;
      const w1 = Math.sin(t * omega) / sinOmega;
      x = a.x * w0 + b.x * w1;
      y = a.y * w0 + b.y * w1;
      z = a.z * w0 + b.z * w1;
    }
    const boost = 1 + lift * Math.sin(Math.PI * t);
    const scale = GLOBE_FOV / (GLOBE_FOV - z * boost * GLOBE_RADIUS);
    const px = GLOBE_CX + x * boost * GLOBE_RADIUS * scale;
    const py = GLOBE_CY + y * boost * GLOBE_RADIUS * scale;
    cmds.push(`${k === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
  }

  return { d: cmds.join(" "), opacity };
}

const INITIAL_GLOBE = projectGlobe(GLOBE_INITIAL_ROT_Y);
const INITIAL_GLOBE_ARCS = GLOBE_ARCS.map(([a, b]) =>
  greatCirclePath(INITIAL_GLOBE.rotated[a], INITIAL_GLOBE.rotated[b], 0.12),
);

function MissionGraphic() {
  const ref = useRef<SVGSVGElement>(null);
  const edgeRefs = useRef<Array<SVGLineElement | null>>([]);
  const arcRefs = useRef<Array<SVGPathElement | null>>([]);
  const nodeRefs = useRef<Array<SVGCircleElement | null>>([]);
  const rotRef = useRef(GLOBE_INITIAL_ROT_Y);
  const { shouldAnimate } = useVizLifecycle(ref);

  useEffect(() => {
    if (!shouldAnimate) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      rotRef.current += dt * 0.14;

      const { rotated, projected } = projectGlobe(rotRef.current);

      for (let i = 0; i < GLOBE_EDGES.length; i++) {
        const el = edgeRefs.current[i];
        if (!el) continue;
        const [a, b] = GLOBE_EDGES[i];
        const pa = projected[a];
        const pb = projected[b];
        const avgZ = (pa.z + pb.z) / 2;
        const opacity = avgZ > 0 ? 0.28 + 0.48 * avgZ : 0.08 + 0.12 * (avgZ + 1);

        el.setAttribute("x1", pa.x.toFixed(1));
        el.setAttribute("y1", pa.y.toFixed(1));
        el.setAttribute("x2", pb.x.toFixed(1));
        el.setAttribute("y2", pb.y.toFixed(1));
        el.setAttribute("opacity", opacity.toFixed(2));
      }

      for (let i = 0; i < GLOBE_ARCS.length; i++) {
        const el = arcRefs.current[i];
        if (!el) continue;
        const [a, b] = GLOBE_ARCS[i];
        const arc = greatCirclePath(rotated[a], rotated[b], 0.12);
        el.setAttribute("d", arc.d);
        el.setAttribute("opacity", arc.opacity.toFixed(2));
      }

      for (let i = 0; i < GLOBE_NODE_COUNT; i++) {
        const el = nodeRefs.current[i];
        if (!el) continue;
        const p = projected[i];
        const depthT = (p.z + 1) / 2;
        const r = 1.6 + 2.2 * depthT;
        const opacity = p.z > 0 ? 0.45 + 0.55 * p.z : 0.14 + 0.22 * depthT;

        el.setAttribute("cx", p.x.toFixed(1));
        el.setAttribute("cy", p.y.toFixed(1));
        el.setAttribute("r", r.toFixed(2));
        el.setAttribute("opacity", opacity.toFixed(2));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldAnimate]);

  return (
    <svg ref={ref} viewBox="0 0 200 200" className={styles.svg} aria-hidden="true">
      <circle cx={GLOBE_CX} cy={GLOBE_CY} r={GLOBE_RADIUS + 10} className={styles.missionOrbit} />
      <circle cx={GLOBE_CX} cy={GLOBE_CY} r={GLOBE_RADIUS + 1} className={styles.missionHorizon} />
      <ellipse
        cx={GLOBE_CX}
        cy={GLOBE_CY}
        rx={GLOBE_RADIUS}
        ry={GLOBE_RADIUS * 0.25}
        className={styles.missionParallel}
      />

      {GLOBE_EDGES.map(([a, b], idx) => {
        const pa = INITIAL_GLOBE.projected[a];
        const pb = INITIAL_GLOBE.projected[b];
        const avgZ = (pa.z + pb.z) / 2;
        const opacity = avgZ > 0 ? 0.28 + 0.48 * avgZ : 0.08 + 0.12 * (avgZ + 1);
        return (
          <line
            key={idx}
            ref={(el) => {
              edgeRefs.current[idx] = el;
            }}
            x1={pa.x.toFixed(1)}
            y1={pa.y.toFixed(1)}
            x2={pb.x.toFixed(1)}
            y2={pb.y.toFixed(1)}
            opacity={opacity.toFixed(2)}
            className={styles.missionEdge}
          />
        );
      })}

      {INITIAL_GLOBE_ARCS.map((arc, idx) => (
        <path
          key={idx}
          ref={(el) => {
            arcRefs.current[idx] = el;
          }}
          d={arc.d}
          opacity={arc.opacity.toFixed(2)}
          className={idx === 0 ? styles.missionArcConsensus : styles.missionArcPrimary}
        />
      ))}

      {INITIAL_GLOBE.projected.map((p, idx) => {
        const depthT = (p.z + 1) / 2;
        const r = 1.6 + 2.2 * depthT;
        const opacity = p.z > 0 ? 0.45 + 0.55 * p.z : 0.14 + 0.22 * depthT;
        const isRelay = GLOBE_HIGHLIGHT_NODES.has(idx);
        return (
          <circle
            key={idx}
            ref={(el) => {
              nodeRefs.current[idx] = el;
            }}
            cx={p.x.toFixed(1)}
            cy={p.y.toFixed(1)}
            r={r.toFixed(2)}
            opacity={opacity.toFixed(2)}
            className={isRelay ? styles.missionNodeRelay : styles.missionNode}
          />
        );
      })}
    </svg>
  );
}

export function CapabilityGraphic({ id }: { id: string }): ReactNode {
  switch (id) {
    case "consensus":
      return <ConsensusGraphic />;
    case "scale":
      return <ScaleGraphic />;
    case "performance":
      return <PerformanceGraphic />;
    case "developer":
      return <DeveloperGraphic />;
    case "agentic":
      return <AgenticGraphic />;
    case "mission":
      return <MissionGraphic />;
    default:
      return null;
  }
}
