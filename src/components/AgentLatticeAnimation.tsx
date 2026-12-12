"use client";

import { useEffect, useRef } from "react";
import { readVizPalette, useVizLifecycle } from "@/lib/use-viz-lifecycle";
import styles from "./AgentLatticeAnimation.module.css";

const SVG_NS = "http://www.w3.org/2000/svg";
const VB = 400;
const CX = VB / 2;
const CY = VB / 2;
const FOV = 600;
const INITIAL_NODES = 44;
const MAX_NODES = 80;
const EDGE_ANGLE_THRESHOLD = 0.82;

const RADIUS_BASE = 154;
const RADIUS_GROWTH = 0.27;
const GROWTH_SMOOTHING = 2;

const ROTATION_SPEED = 0.1;
const TILT = 0.18;
const DRIFT_AMP = 0.035;
const NODE_R_MIN = 2;
const NODE_R_MAX = 5;

const BROADCAST_INTERVAL = 3.5;
const SIGNAL_DURATION = 0.8;
const SIGNAL_R = 2.5;
const ENERGY_DECAY = 0.982;

const SPAWN_INTERVAL_INITIAL = 4.0;
const SPAWN_INTERVAL_MIN = 1.5;
const SPAWN_ACCELERATION = 0.94;

const EXPANSION_STRENGTH = 0.18;
const EXPANSION_SMOOTHING = 4;

const PHI = Math.PI * (3 - Math.sqrt(5));
const DARK_LATTICE_BLUE = "#7CA3DC";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Edge {
  a: number;
  b: number;
}

interface Signal {
  fromIdx: number;
  toIdx: number;
  startTime: number;
}

interface BroadcastWave {
  frontier: number[];
  visited: Set<number>;
  nextTime: number;
}

interface Projected {
  x: number;
  y: number;
  scale: number;
  z: number;
}

interface AgentTheme {
  edgeColor: string;
  nodeColor: string;
  signalColor: string;
  edgeMin: number;
  edgeRange: number;
  edgeMax: number;
  nodeMin: number;
  nodeRange: number;
  nodeMax: number;
  signalFillOpacity: number;
  signalPeakOpacity: number;
}

interface SimState {
  visibleCount: number;
  smoothGrowth: number;
  smoothRadius: number;
  spawnInterval: number;
  simTime: number;
  prevOrder: number[];
  energy: number[];
  birthTime: number[];
  edges: Edge[];
  edgeEls: SVGLineElement[];
  nodeEls: SVGCircleElement[];
  signals: Signal[];
  signalEls: SVGCircleElement[];
  signalPool: SVGCircleElement[];
  waves: BroadcastWave[];
  nextBroadcast: number;
  nextSpawn: number;
  theme: AgentTheme;
}

function fibonacciSphere(n: number): Vec3[] {
  const pts: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = PHI * i;
    pts.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r });
  }
  return pts;
}

// Reorder latitude-sorted sphere points via Van der Corput bit-reversal so any
// initial prefix covers the full sphere evenly rather than clustering at one pole.
function interleaveSphereOrder(points: readonly Vec3[]): Vec3[] {
  const n = points.length;
  const bits = Math.ceil(Math.log2(n));
  const limit = 1 << bits;
  const ordered: Vec3[] = [];
  for (let i = 0; i < limit; i++) {
    let rev = 0;
    let x = i;
    for (let b = 0; b < bits; b++) {
      rev = (rev << 1) | (x & 1);
      x >>= 1;
    }
    if (rev < n) ordered.push(points[rev]);
  }
  return ordered;
}

const ALL_BASE_POSITIONS = interleaveSphereOrder(fibonacciSphere(MAX_NODES));

function normalize(v: Vec3): Vec3 {
  const len = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function rotateY(p: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
}

function rotateX(p: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
}

function project(p: Vec3, radius: number): Projected {
  const wz = p.z * radius;
  const scale = FOV / (FOV + wz);
  return {
    x: CX + p.x * radius * scale,
    y: CY + p.y * radius * scale,
    scale,
    z: p.z,
  };
}

function driftedPosition(base: Vec3, index: number, t: number): Vec3 {
  const f1 = 0.25 + index * 0.017;
  const f2 = 0.18 + index * 0.013;
  const p1 = index * 1.618;
  const p2 = index * 2.399;
  const dx = Math.sin(t * f1 + p1) * DRIFT_AMP;
  const dy = Math.sin(t * f2 + p2) * DRIFT_AMP;
  const dz = Math.cos(t * f1 * 0.7 + index * 0.831) * DRIFT_AMP;
  return normalize({ x: base.x + dx, y: base.y + dy, z: base.z + dz });
}

function growthRadius(nodeCount: number): number {
  const growth = Math.log(1 + (nodeCount - INITIAL_NODES) / INITIAL_NODES);
  return RADIUS_BASE * (1 + RADIUS_GROWTH * growth);
}

function buildEdges(positions: readonly Vec3[], count: number): Edge[] {
  const edges: Edge[] = [];
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      const dot =
        positions[i].x * positions[j].x +
        positions[i].y * positions[j].y +
        positions[i].z * positions[j].z;
      if (Math.acos(Math.min(dot, 1)) <= EDGE_ANGLE_THRESHOLD) {
        edges.push({ a: i, b: j });
      }
    }
  }
  return edges;
}

function expLerp(current: number, target: number, rate: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-dt * rate));
}

function resolveAgentTheme(el: Element | null): AgentTheme {
  const palette = readVizPalette(el);
  const forcedColors = window.matchMedia("(forced-colors: active)").matches;
  const highContrast = window.matchMedia("(prefers-contrast: more)").matches;
  const boost = highContrast ? 0.12 : 0;

  if (forcedColors) {
    return {
      edgeColor: "CanvasText",
      nodeColor: "CanvasText",
      signalColor: "Highlight",
      edgeMin: 0.28,
      edgeRange: 0.35,
      edgeMax: 0.85,
      nodeMin: 0.45,
      nodeRange: 0.55,
      nodeMax: 1,
      signalFillOpacity: 1,
      signalPeakOpacity: 1,
    };
  }

  if (palette.isLight) {
    return {
      edgeColor: palette.inkPrimary,
      nodeColor: palette.inkStrong,
      signalColor: palette.signalConsensus,
      edgeMin: 0.14 + boost,
      edgeRange: 0.24,
      edgeMax: 0.68,
      nodeMin: 0.18 + boost,
      nodeRange: 0.62,
      nodeMax: 0.94,
      signalFillOpacity: 0.95,
      signalPeakOpacity: 0.92,
    };
  }

  return {
    edgeColor: DARK_LATTICE_BLUE,
    nodeColor: DARK_LATTICE_BLUE,
    signalColor: palette.signalConsensus,
    edgeMin: 0.18 + boost,
    edgeRange: 0.22,
    edgeMax: 0.6,
    nodeMin: 0.15 + boost,
    nodeRange: 0.55,
    nodeMax: 0.9,
    signalFillOpacity: 0.8,
    signalPeakOpacity: 0.8,
  };
}

export default function AgentLatticeAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);
  const edgesGroupRef = useRef<SVGGElement>(null);
  const nodesGroupRef = useRef<SVGGElement>(null);
  const signalsGroupRef = useRef<SVGGElement>(null);
  const simRef = useRef<SimState | null>(null);
  const { shouldAnimate, reduceMotion, themeTick } = useVizLifecycle(containerRef);

  useEffect(() => {
    const edgesGroup = edgesGroupRef.current;
    const nodesGroup = nodesGroupRef.current;
    const signalsGroup = signalsGroupRef.current;
    if (!edgesGroup || !nodesGroup || !signalsGroup) return;

    // Under reduced motion, draw the fully grown network once instead of animating growth.
    const initialNodes = reduceMotion ? MAX_NODES : INITIAL_NODES;
    const initialGrowth = growthRadius(initialNodes);
    const theme = resolveAgentTheme(containerRef.current);

    const birthTime: number[] = Array.from({ length: MAX_NODES }, (_, i) =>
      i < initialNodes ? -10 : Infinity,
    );
    const edges = buildEdges(ALL_BASE_POSITIONS, initialNodes);

    const edgeEls: SVGLineElement[] = edges.map(() => {
      const el = document.createElementNS(SVG_NS, "line");
      el.setAttribute("stroke-width", "0.6");
      el.setAttribute("stroke-linecap", "round");
      el.setAttribute("stroke", theme.edgeColor);
      edgesGroup.appendChild(el);
      return el;
    });

    const nodeEls: SVGCircleElement[] = Array.from({ length: MAX_NODES }, () => {
      const el = document.createElementNS(SVG_NS, "circle");
      el.setAttribute("opacity", "0");
      el.setAttribute("fill", theme.nodeColor);
      nodesGroup.appendChild(el);
      return el;
    });

    simRef.current = {
      visibleCount: initialNodes,
      smoothGrowth: initialGrowth,
      smoothRadius: initialGrowth,
      spawnInterval: SPAWN_INTERVAL_INITIAL,
      simTime: 0,
      prevOrder: [],
      energy: new Array<number>(MAX_NODES).fill(0),
      birthTime,
      edges,
      edgeEls,
      nodeEls,
      signals: [],
      signalEls: [],
      signalPool: [],
      waves: [],
      nextBroadcast: 2.0,
      nextSpawn: 3.0,
      theme,
    };

    return () => {
      edgesGroup.replaceChildren();
      nodesGroup.replaceChildren();
      signalsGroup.replaceChildren();
      simRef.current = null;
    };
  }, [reduceMotion]);

  useEffect(() => {
    const sim = simRef.current;
    const edgesGroup = edgesGroupRef.current;
    const nodesGroup = nodesGroupRef.current;
    const signalsGroup = signalsGroupRef.current;
    if (!sim || !edgesGroup || !nodesGroup || !signalsGroup) return;

    const theme = resolveAgentTheme(containerRef.current);
    sim.theme = theme;

    for (let i = 0; i < sim.edgeEls.length; i++) {
      sim.edgeEls[i].setAttribute("stroke", theme.edgeColor);
    }
    for (let i = 0; i < sim.nodeEls.length; i++) {
      sim.nodeEls[i].setAttribute("fill", theme.nodeColor);
    }
    for (let i = 0; i < sim.signalEls.length; i++) {
      sim.signalEls[i].setAttribute("fill", theme.signalColor);
      sim.signalEls[i].setAttribute("fill-opacity", String(theme.signalFillOpacity));
    }
    for (let i = 0; i < sim.signalPool.length; i++) {
      sim.signalPool[i].setAttribute("fill", theme.signalColor);
      sim.signalPool[i].setAttribute("fill-opacity", String(theme.signalFillOpacity));
    }

    const syncEdgeEls = () => {
      while (sim.edgeEls.length > sim.edges.length) {
        sim.edgeEls.pop()?.remove();
      }
      while (sim.edgeEls.length < sim.edges.length) {
        const el = document.createElementNS(SVG_NS, "line");
        el.setAttribute("stroke-width", "0.6");
        el.setAttribute("stroke-linecap", "round");
        el.setAttribute("stroke", sim.theme.edgeColor);
        edgesGroup.appendChild(el);
        sim.edgeEls.push(el);
      }
    };

    const getSignalEl = (): SVGCircleElement => {
      const pooled = sim.signalPool.pop();
      if (pooled) return pooled;
      const el = document.createElementNS(SVG_NS, "circle");
      el.setAttribute("r", String(SIGNAL_R));
      el.setAttribute("fill", sim.theme.signalColor);
      el.setAttribute("fill-opacity", String(sim.theme.signalFillOpacity));
      signalsGroup.appendChild(el);
      return el;
    };

    const renderFrame = (dt: number, advance: boolean) => {
      if (advance) {
        sim.simTime += dt;
        const now = sim.simTime;

        // Match 60 fps exponential energy decay across 60 Hz and high-refresh displays.
        const decay = Math.pow(ENERGY_DECAY, dt * 60);
        for (let i = 0; i < sim.visibleCount; i++) {
          sim.energy[i] *= decay;
        }

        if (now >= sim.nextBroadcast && sim.visibleCount > 0) {
          const origin = Math.floor(Math.random() * sim.visibleCount);
          sim.energy[origin] = Math.min(sim.energy[origin] + 1.0, 1);
          sim.waves.push({
            frontier: [origin],
            visited: new Set([origin]),
            nextTime: now + SIGNAL_DURATION * 0.7,
          });
          sim.nextBroadcast = now + BROADCAST_INTERVAL + Math.random() * 1.5;
        }

        for (let w = sim.waves.length - 1; w >= 0; w--) {
          const wave = sim.waves[w];
          if (now >= wave.nextTime && wave.frontier.length > 0) {
            const next: number[] = [];
            for (const nodeIdx of wave.frontier) {
              for (const edge of sim.edges) {
                const nb = edge.a === nodeIdx ? edge.b : edge.b === nodeIdx ? edge.a : -1;
                if (nb >= 0 && !wave.visited.has(nb)) {
                  wave.visited.add(nb);
                  next.push(nb);
                  sim.signals.push({ fromIdx: nodeIdx, toIdx: nb, startTime: now });
                  sim.signalEls.push(getSignalEl());
                }
              }
            }
            wave.frontier = next;
            wave.nextTime = now + SIGNAL_DURATION;
            if (next.length === 0) sim.waves.splice(w, 1);
          }
        }

        if (now >= sim.nextSpawn && sim.visibleCount < MAX_NODES) {
          sim.birthTime[sim.visibleCount] = now;
          sim.visibleCount++;
          sim.edges = buildEdges(ALL_BASE_POSITIONS, sim.visibleCount);
          syncEdgeEls();
          sim.spawnInterval = Math.max(SPAWN_INTERVAL_MIN, sim.spawnInterval * SPAWN_ACCELERATION);
          sim.nextSpawn = now + sim.spawnInterval + Math.random() * sim.spawnInterval * 0.4;
        }

        const targetGrowth = growthRadius(sim.visibleCount);
        sim.smoothGrowth = expLerp(sim.smoothGrowth, targetGrowth, GROWTH_SMOOTHING, dt);

        let totalEnergy = 0;
        for (let i = 0; i < sim.visibleCount; i++) totalEnergy += sim.energy[i];
        const meanEnergy = totalEnergy / sim.visibleCount;
        const targetRadius = sim.smoothGrowth * (1 + meanEnergy * EXPANSION_STRENGTH);
        sim.smoothRadius = expLerp(sim.smoothRadius, targetRadius, EXPANSION_SMOOTHING, dt);
      }

      const now = sim.simTime;
      const rotAngle = now * ROTATION_SPEED;
      const projected: Projected[] = [];

      for (let i = 0; i < sim.visibleCount; i++) {
        const drifted = driftedPosition(ALL_BASE_POSITIONS[i], i, now);
        const rotated = rotateX(rotateY(drifted, rotAngle), TILT);
        projected.push(project(rotated, sim.smoothRadius));
      }

      const activeTheme = sim.theme;

      for (let i = 0; i < sim.edges.length; i++) {
        const edge = sim.edges[i];
        if (edge.a >= projected.length || edge.b >= projected.length) continue;
        const pa = projected[edge.a];
        const pb = projected[edge.b];
        const depthT = ((pa.z + pb.z) / 2 + 1) / 2;
        const edgeEnergy = (sim.energy[edge.a] + sim.energy[edge.b]) / 2;
        const energyBoost = edgeEnergy * edgeEnergy * 0.5;
        const fadeA = Math.min((now - sim.birthTime[edge.a]) * 1.5, 1);
        const fadeB = Math.min((now - sim.birthTime[edge.b]) * 1.5, 1);
        const opacity = Math.min(
          (activeTheme.edgeMin + activeTheme.edgeRange * depthT + energyBoost) * fadeA * fadeB,
          activeTheme.edgeMax,
        );

        const el = sim.edgeEls[i];
        el.setAttribute("x1", pa.x.toFixed(1));
        el.setAttribute("y1", pa.y.toFixed(1));
        el.setAttribute("x2", pb.x.toFixed(1));
        el.setAttribute("y2", pb.y.toFixed(1));
        el.setAttribute("stroke-opacity", Math.max(opacity, 0).toFixed(3));
      }

      const indices: number[] = [];
      for (let i = 0; i < projected.length; i++) indices.push(i);
      indices.sort((a, b) => projected[a].z - projected[b].z);

      const orderChanged =
        sim.prevOrder.length !== indices.length ||
        indices.some((v, idx) => v !== sim.prevOrder[idx]);

      for (const i of indices) {
        const p = projected[i];
        const depthT = (p.z + 1) / 2;
        const fadeIn = Math.min((now - sim.birthTime[i]) * 1.5, 1);
        const breathe = Math.sin(now * 0.8 + i * 1.618) * 0.08;
        const pulse = Math.pow(sim.energy[i], 1.5) * 1.5;
        const r =
          (NODE_R_MIN + (NODE_R_MAX - NODE_R_MIN) * depthT) * (1 + breathe + pulse) * fadeIn;
        const opacity =
          (activeTheme.nodeMin + activeTheme.nodeRange * depthT + sim.energy[i] * 0.3) * fadeIn;

        const el = sim.nodeEls[i];
        el.setAttribute("cx", p.x.toFixed(1));
        el.setAttribute("cy", p.y.toFixed(1));
        el.setAttribute("r", Math.max(r, 0).toFixed(2));
        el.setAttribute("fill-opacity", Math.min(Math.max(opacity, 0), activeTheme.nodeMax).toFixed(3));
        el.setAttribute("opacity", "1");
        if (orderChanged) nodesGroup.appendChild(el);
      }

      for (let i = projected.length; i < MAX_NODES; i++) {
        sim.nodeEls[i].setAttribute("opacity", "0");
      }

      if (orderChanged) sim.prevOrder = indices.slice();

      for (let i = sim.signals.length - 1; i >= 0; i--) {
        const sig = sim.signals[i];
        const t = (now - sig.startTime) / SIGNAL_DURATION;
        if (t >= 1 || sig.fromIdx >= projected.length || sig.toIdx >= projected.length) {
          // Inject arrival energy when the signal reaches its target node.
          if (advance && t >= 1 && sig.toIdx < sim.visibleCount) {
            sim.energy[sig.toIdx] = Math.min(sim.energy[sig.toIdx] + 0.8, 1);
          }
          sim.signalEls[i].setAttribute("opacity", "0");
          sim.signalPool.push(sim.signalEls[i]);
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
        const from = projected[sig.fromIdx];
        const to = projected[sig.toIdx];
        const x = from.x + (to.x - from.x) * ease;
        const y = from.y + (to.y - from.y) * ease;
        const opacity =
          Math.min(t * 5, 1) * Math.min((1 - t) * 4, 1) * activeTheme.signalPeakOpacity;
        sim.signalEls[i].setAttribute("cx", x.toFixed(1));
        sim.signalEls[i].setAttribute("cy", y.toFixed(1));
        sim.signalEls[i].setAttribute("opacity", Math.max(opacity, 0).toFixed(3));
      }
    };

    renderFrame(0, false);

    if (!shouldAnimate) return;

    let rafId = 0;
    let lastTime = performance.now() / 1000;

    const tick = (nowMs: number) => {
      const wallNow = nowMs / 1000;
      const dt = Math.min(Math.max(wallNow - lastTime, 0), 0.05);
      lastTime = wallNow;
      renderFrame(dt, true);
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
        aria-label="Living three-dimensional sphere of autonomous agent nodes growing and broadcasting signals across the lattice."
        xmlns={SVG_NS}
      >
        <g ref={edgesGroupRef} />
        <g ref={nodesGroupRef} />
        <g ref={signalsGroupRef} />
      </svg>
    </div>
  );
}
