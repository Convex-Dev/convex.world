"use client";

import { useEffect, useRef } from "react";
import { readVizPalette, useVizLifecycle } from "@/lib/use-viz-lifecycle";
import styles from "./VisionNetworkAnimation.module.css";

const SVG_NS = "http://www.w3.org/2000/svg";
const VB = 400;
const CX = VB / 2;
const CY = VB / 2;
const NUM_NODES = 42;
const SPHERE_RADIUS = 200;
const ROTATION_SPEED = 0.15;
const TILT = 0.15;
const FOV = 600;
const NODE_R_MIN = 1.5;
const NODE_R_MAX = 4.5;
const EDGE_ANGLE_THRESHOLD = 0.65;
const DARK_NODE_BLUE = "#7CA3DC";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Edge {
  a: number;
  b: number;
}

interface Projected {
  x: number;
  y: number;
  scale: number;
  z: number;
}

interface VisionTheme {
  edgeColor: string;
  nodeColor: string;
  edgeMin: number;
  edgeRange: number;
  nodeMin: number;
  nodeRange: number;
}

interface SvgElements {
  edgeEls: SVGLineElement[];
  nodeEls: SVGCircleElement[];
  prevOrder: number[];
}

function fibonacciSphere(n: number): Vec3[] {
  const pts: Vec3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = golden * i;
    pts.push({
      x: Math.cos(theta) * radius,
      y,
      z: Math.sin(theta) * radius,
    });
  }
  return pts;
}

const UNIT_POINTS = fibonacciSphere(NUM_NODES);

function buildEdges(): Edge[] {
  const edges: Edge[] = [];
  for (let i = 0; i < UNIT_POINTS.length; i++) {
    for (let j = i + 1; j < UNIT_POINTS.length; j++) {
      const a = UNIT_POINTS[i];
      const b = UNIT_POINTS[j];
      const dot = a.x * b.x + a.y * b.y + a.z * b.z;
      if (Math.acos(Math.min(dot, 1)) <= EDGE_ANGLE_THRESHOLD) {
        edges.push({ a: i, b: j });
      }
    }
  }
  return edges;
}

const EDGES = buildEdges();

function rotateY(p: Vec3, angle: number): Vec3 {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x * cos + p.z * sin,
    y: p.y,
    z: -p.x * sin + p.z * cos,
  };
}

function rotateX(p: Vec3, angle: number): Vec3 {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x,
    y: p.y * cos - p.z * sin,
    z: p.y * sin + p.z * cos,
  };
}

function project(p: Vec3, cx: number, cy: number): Projected {
  const scale = FOV / (FOV + p.z * SPHERE_RADIUS);
  return {
    x: cx + p.x * SPHERE_RADIUS * scale,
    y: cy + p.y * SPHERE_RADIUS * scale,
    scale,
    z: p.z,
  };
}

function resolveVisionTheme(el: Element | null): VisionTheme {
  const palette = readVizPalette(el);
  const forcedColors = window.matchMedia("(forced-colors: active)").matches;
  const highContrast = window.matchMedia("(prefers-contrast: more)").matches;
  const edgeBoost = highContrast ? 0.12 : 0;
  const nodeBoost = highContrast ? 0.16 : 0;

  if (forcedColors) {
    return {
      edgeColor: "CanvasText",
      nodeColor: "CanvasText",
      edgeMin: 0.25,
      edgeRange: 0.45,
      nodeMin: 0.45,
      nodeRange: 0.55,
    };
  }

  if (palette.isLight) {
    return {
      edgeColor: palette.inkPrimary,
      nodeColor: palette.inkStrong,
      edgeMin: 0.08 + edgeBoost,
      edgeRange: 0.24,
      nodeMin: 0.14 + nodeBoost,
      nodeRange: 0.68,
    };
  }

  return {
    edgeColor: palette.inkPrimary,
    nodeColor: DARK_NODE_BLUE,
    edgeMin: 0.09 + edgeBoost,
    edgeRange: 0.24,
    nodeMin: 0.08 + nodeBoost,
    nodeRange: 0.62,
  };
}

export default function VisionNetworkAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);
  const edgesGroupRef = useRef<SVGGElement>(null);
  const nodesGroupRef = useRef<SVGGElement>(null);
  const elementsRef = useRef<SvgElements | null>(null);
  const elapsedRef = useRef(0);
  const { shouldAnimate, reduceMotion, themeTick } = useVizLifecycle(containerRef);

  useEffect(() => {
    const edgesGroup = edgesGroupRef.current;
    const nodesGroup = nodesGroupRef.current;
    if (!edgesGroup || !nodesGroup) return;

    const edgeEls: SVGLineElement[] = EDGES.map(() => {
      const el = document.createElementNS(SVG_NS, "line");
      el.setAttribute("stroke-width", "0.75");
      el.setAttribute("stroke-linecap", "round");
      edgesGroup.appendChild(el);
      return el;
    });

    const nodeEls: SVGCircleElement[] = UNIT_POINTS.map(() => {
      const el = document.createElementNS(SVG_NS, "circle");
      nodesGroup.appendChild(el);
      return el;
    });

    elementsRef.current = { edgeEls, nodeEls, prevOrder: [] };

    return () => {
      edgesGroup.replaceChildren();
      nodesGroup.replaceChildren();
      elementsRef.current = null;
    };
  }, []);

  useEffect(() => {
    const elements = elementsRef.current;
    const nodesGroup = nodesGroupRef.current;
    if (!elements || !nodesGroup) return;

    const theme = resolveVisionTheme(containerRef.current);
    const { edgeEls, nodeEls } = elements;

    for (let i = 0; i < edgeEls.length; i++) {
      edgeEls[i].setAttribute("stroke", theme.edgeColor);
    }
    for (let i = 0; i < nodeEls.length; i++) {
      nodeEls[i].setAttribute("fill", theme.nodeColor);
    }

    const renderFrame = (angle: number) => {
      const projected = UNIT_POINTS.map((p) => {
        const rotated = rotateX(rotateY(p, angle), TILT);
        return project(rotated, CX, CY);
      });

      for (let i = 0; i < EDGES.length; i++) {
        const edge = EDGES[i];
        const pa = projected[edge.a];
        const pb = projected[edge.b];
        const depthT = ((pa.z + pb.z) / 2 + 1) / 2;
        const opacity = Math.min(theme.edgeMin + theme.edgeRange * depthT, 1);

        const el = edgeEls[i];
        el.setAttribute("x1", pa.x.toFixed(1));
        el.setAttribute("y1", pa.y.toFixed(1));
        el.setAttribute("x2", pb.x.toFixed(1));
        el.setAttribute("y2", pb.y.toFixed(1));
        el.setAttribute("stroke-opacity", opacity.toFixed(3));
      }

      const indices = projected.map((_, i) => i);
      indices.sort((a, b) => projected[a].z - projected[b].z);

      // Reorder SVG DOM only when painter z-order actually changes.
      const orderChanged =
        elements.prevOrder.length !== indices.length ||
        indices.some((v, idx) => v !== elements.prevOrder[idx]);

      for (let order = 0; order < indices.length; order++) {
        const i = indices[order];
        const p = projected[i];
        const depthT = (p.z + 1) / 2;
        const r = NODE_R_MIN + (NODE_R_MAX - NODE_R_MIN) * depthT;
        const opacity = Math.min(theme.nodeMin + theme.nodeRange * depthT, 1);

        const el = nodeEls[i];
        el.setAttribute("cx", p.x.toFixed(1));
        el.setAttribute("cy", p.y.toFixed(1));
        el.setAttribute("r", r.toFixed(2));
        el.setAttribute("fill-opacity", opacity.toFixed(3));
        if (orderChanged) nodesGroup.appendChild(el);
      }
      if (orderChanged) elements.prevOrder = indices;
    };

    renderFrame(reduceMotion ? 0 : elapsedRef.current * ROTATION_SPEED);

    if (!shouldAnimate) return;

    let rafId = 0;
    let lastTime = performance.now() / 1000;

    const tick = (nowMs: number) => {
      const now = nowMs / 1000;
      const dt = Math.min(Math.max(now - lastTime, 0), 0.05);
      lastTime = now;
      elapsedRef.current += dt;

      renderFrame(elapsedRef.current * ROTATION_SPEED);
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
        aria-label="Rotating three-dimensional globe of equal peer nodes connected in an open mesh network."
        xmlns={SVG_NS}
      >
        <g ref={edgesGroupRef} />
        <g ref={nodesGroupRef} />
      </svg>
    </div>
  );
}
