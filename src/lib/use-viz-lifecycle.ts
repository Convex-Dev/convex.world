"use client";

import { useEffect, useState, type RefObject } from "react";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";

export interface VizPalette {
  isLight: boolean;
  surfaceVoid: string;
  surfaceBase: string;
  surfaceElevated: string;
  surfaceOverlay: string;
  surfaceNode: string;
  surfaceNodeHover: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  inkStrong: string;
  inkPrimary: string;
  inkMuted: string;
  inkSubtle: string;
  inkAxis: string;
  signalConsensus: string;
  signalJuice: string;
  areaTint: string;
  fontMono: string;
}

const DARK_FALLBACKS: Omit<VizPalette, "isLight" | "fontMono"> = {
  surfaceVoid: "#090B10",
  surfaceBase: "#0E1117",
  surfaceElevated: "#161B24",
  surfaceOverlay: "#1F2633",
  surfaceNode: "#161B24",
  surfaceNodeHover: "#283142",
  textPrimary: "#F5F7FA",
  textSecondary: "#BAC3D1",
  textTertiary: "#9AA6BA",
  inkStrong: "#B8D8EB",
  inkPrimary: "#6AAAEE",
  inkMuted: "#416BA9",
  inkSubtle: "rgba(106, 170, 238, 0.22)",
  inkAxis: "rgba(184, 216, 235, 0.38)",
  signalConsensus: "#93D500",
  signalJuice: "#E0CC00",
  areaTint: "rgba(106, 170, 238, 0.10)",
};

const LIGHT_FALLBACKS: Omit<VizPalette, "isLight" | "fontMono"> = {
  surfaceVoid: "#E7EDF5",
  surfaceBase: "#EAEEF5",
  surfaceElevated: "#EDF2F8",
  surfaceOverlay: "#FFFFFF",
  surfaceNode: "#FFFFFF",
  surfaceNodeHover: "#E2E9F3",
  textPrimary: "#0F172A",
  textSecondary: "#3B4A60",
  textTertiary: "#4E5E75",
  inkStrong: "#0F206C",
  inkPrimary: "#2B538F",
  inkMuted: "#416BA9",
  inkSubtle: "rgba(15, 32, 108, 0.14)",
  inkAxis: "rgba(15, 32, 108, 0.32)",
  signalConsensus: "#376400",
  signalJuice: "#735B00",
  areaTint: "rgba(43, 83, 143, 0.08)",
};

function cssVar(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  const value = styles.getPropertyValue(name).trim();
  return value || fallback;
}

/**
 * Resolve semantic visualisation colours from CSS custom properties once per
 * mount or theme change, with dark/light fallbacks when tokens are not yet defined.
 */
export function readVizPalette(el?: Element | null): VizPalette {
  const root = document.documentElement;
  const isLight = root.classList.contains("light");
  const fb = isLight ? LIGHT_FALLBACKS : DARK_FALLBACKS;
  const styles = getComputedStyle(el ?? root);

  return {
    isLight,
    surfaceVoid: cssVar(styles, "--surface-void", fb.surfaceVoid),
    surfaceBase: cssVar(styles, "--surface-base", fb.surfaceBase),
    surfaceElevated: cssVar(styles, "--surface-elevated", fb.surfaceElevated),
    surfaceOverlay: cssVar(styles, "--surface-overlay", fb.surfaceOverlay),
    surfaceNode: cssVar(styles, "--viz-surface-node", fb.surfaceNode),
    surfaceNodeHover: cssVar(styles, "--viz-surface-node-hover", fb.surfaceNodeHover),
    textPrimary: cssVar(styles, "--color-text-primary", fb.textPrimary),
    textSecondary: cssVar(styles, "--color-text-secondary", fb.textSecondary),
    textTertiary: cssVar(styles, "--color-text-tertiary", fb.textTertiary),
    inkStrong: cssVar(styles, "--viz-ink-strong", fb.inkStrong),
    inkPrimary: cssVar(styles, "--viz-ink-primary", fb.inkPrimary),
    inkMuted: cssVar(styles, "--viz-ink-muted", fb.inkMuted),
    inkSubtle: cssVar(styles, "--viz-ink-subtle", fb.inkSubtle),
    inkAxis: cssVar(styles, "--viz-ink-axis", fb.inkAxis),
    signalConsensus: cssVar(styles, "--viz-signal-consensus", fb.signalConsensus),
    signalJuice: cssVar(styles, "--viz-signal-juice", fb.signalJuice),
    areaTint: cssVar(styles, "--viz-area-tint", fb.areaTint),
    fontMono: cssVar(styles, "--font-mono", "ui-monospace, SFMono-Regular, Menlo, monospace"),
  };
}

/**
 * Size a canvas backing store for HiDPI screens (capped at 2x to keep fill rate
 * fast on dense mobile screens) and return a scaled 2D context in CSS pixels.
 */
export function setupHiDpiCanvas(
  canvas: HTMLCanvasElement,
  cssWidth: number,
  cssHeight: number,
): CanvasRenderingContext2D | null {
  const w = Math.max(1, Math.round(cssWidth));
  const h = Math.max(1, Math.round(cssHeight));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(w * dpr);
  const targetH = Math.round(h * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export interface VizLifecycle {
  shouldAnimate: boolean;
  reduceMotion: boolean;
  isVisible: boolean;
  isTabVisible: boolean;
  themeTick: number;
}

/**
 * Pause continuous visualisations when scrolled off-screen, when the browser
 * tab is hidden, or when the visitor prefers reduced motion, and trigger a
 * single repaint when the root theme or contrast preference changes.
 */
export function useVizLifecycle(ref: RefObject<Element | null>): VizLifecycle {
  const reduceMotion = usePrefersReducedMotion();
  const [isVisible, setIsVisible] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [themeTick, setThemeTick] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { rootMargin: "80px", threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabVisible(document.visibilityState !== "hidden");
    };
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    const bump = () => setThemeTick((n) => n + 1);

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === "class") {
          bump();
          break;
        }
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const contrastMql = window.matchMedia("(prefers-contrast: more)");
    const forcedMql = window.matchMedia("(forced-colors: active)");
    contrastMql.addEventListener("change", bump);
    forcedMql.addEventListener("change", bump);

    return () => {
      observer.disconnect();
      contrastMql.removeEventListener("change", bump);
      forcedMql.removeEventListener("change", bump);
    };
  }, []);

  return {
    shouldAnimate: !reduceMotion && isVisible && isTabVisible,
    reduceMotion,
    isVisible,
    isTabVisible,
    themeTick,
  };
}

export interface ElementSize {
  width: number;
  height: number;
}

/**
 * Observe an element's CSS box dimensions via ResizeObserver so Canvas
 * visualisations scale fluidly without window resize listeners or layout thrash.
 */
export function useElementSize(ref: RefObject<Element | null>): ElementSize {
  const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const nextW = Math.round(rect.width);
      const nextH = Math.round(rect.height);
      setSize((prev) =>
        prev.width === nextW && prev.height === nextH ? prev : { width: nextW, height: nextH },
      );
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}
