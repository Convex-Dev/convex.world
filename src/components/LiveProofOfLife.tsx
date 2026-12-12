"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Activity, WifiOff } from "lucide-react";
import { useConvex } from "@/contexts/ConvexContext";
import { useVizLifecycle } from "@/lib/use-viz-lifecycle";
import styles from "./LiveProofOfLife.module.css";

interface MetricValues {
  state: number;
  juice: number;
  green: number;
  finality: number;
}

const INITIAL_METRICS: MetricValues = {
  state: 0,
  juice: 0,
  green: 100,
  finality: 0,
};

const TWEEN_DURATION_MS = 260;

const INTEGER_FORMAT = new Intl.NumberFormat("en-GB", {
  maximumFractionDigits: 0,
});

function formatState(v: number): string {
  return v > 0 ? INTEGER_FORMAT.format(Math.floor(v / 1000)) : "—";
}

function formatJuice(v: number): string {
  return INTEGER_FORMAT.format(Math.floor(v));
}

function formatFinality(v: number): string {
  return `${Math.round(v)}ms`;
}

export default function LiveProofOfLife() {
  const { convex } = useConvex();
  const containerRef = useRef<HTMLDivElement>(null);
  const { isVisible, isTabVisible, reduceMotion } = useVizLifecycle(containerRef);

  const [targets, setTargets] = useState<MetricValues>(INITIAL_METRICS);
  const [display, setDisplay] = useState<MetricValues>(INITIAL_METRICS);
  const [pulseKey, setPulseKey] = useState(0);
  const [isConnected, setIsConnected] = useState(false);

  const displayRef = useRef<MetricValues>(INITIAL_METRICS);

  const fetchStatus = useCallback(async () => {
    try {
      const result = (await convex.query("[*timestamp* *juice-price*]")) as {
        value?: unknown[];
        peerLatencyMs?: number;
        errorCode?: string;
      };

      if (Array.isArray(result.value) && result.value.length >= 2) {
        const [timestamp, juicePrice] = result.value;
        const latency = result.peerLatencyMs ?? 0;

        setIsConnected(true);
        setTargets({
          state: typeof timestamp === "number" ? timestamp : 0,
          juice: typeof juicePrice === "number" ? juicePrice : 0,
          green: 100,
          finality: latency,
        });
        setPulseKey((k) => k + 1);
      } else {
        setIsConnected(false);
      }
    } catch {
      setIsConnected(false);
    }
  }, [convex]);

  // Poll every 15s only while the strip is on-screen and the tab is active.
  useEffect(() => {
    if (!isVisible || !isTabVisible) return;

    fetchStatus();
    const interval = setInterval(fetchStatus, 15000);
    return () => clearInterval(interval);
  }, [fetchStatus, isVisible, isTabVisible]);

  // Bounded 260ms ease-out tween when target metrics update; snaps under reduced motion.
  useEffect(() => {
    if (reduceMotion) {
      displayRef.current = targets;
      setDisplay(targets);
      return;
    }

    const from = displayRef.current;
    const same =
      from.state === targets.state &&
      from.juice === targets.juice &&
      from.green === targets.green &&
      from.finality === targets.finality;
    if (same) return;

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const raw = Math.min((now - startTime) / TWEEN_DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - raw, 3);

      const next: MetricValues = {
        state: from.state + (targets.state - from.state) * eased,
        juice: from.juice + (targets.juice - from.juice) * eased,
        green: from.green + (targets.green - from.green) * eased,
        finality: from.finality + (targets.finality - from.finality) * eased,
      };
      displayRef.current = next;
      setDisplay(next);

      if (raw < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [targets, reduceMotion]);

  return (
    <div ref={containerRef} className={styles.strip}>
      {pulseKey > 0 && !reduceMotion && (
        <span
          key={pulseKey}
          className={`${styles.heartbeatBar} ${styles.heartbeatBarActive}`}
          aria-hidden="true"
        />
      )}

      <div className={styles.status} role="status" aria-live="polite">
        {isConnected ? (
          <Activity size={16} strokeWidth={1.75} className={styles.statusIcon} aria-hidden="true" />
        ) : (
          <WifiOff
            size={16}
            strokeWidth={1.75}
            className={`${styles.statusIcon} ${styles.statusIconOffline}`}
            aria-hidden="true"
          />
        )}
        <span className={`${styles.statusText}${isConnected ? "" : ` ${styles.statusTextOffline}`}`}>
          {isConnected ? "Online" : "Offline"}
        </span>
      </div>

      <div className={styles.metrics}>
        <div className={styles.item}>
          <div className={styles.label}>Consensus State</div>
          <div className={styles.value}>{formatState(display.state)}</div>
        </div>

        <div className={styles.item}>
          <div className={styles.label}>Compute Cost</div>
          <div className={styles.value}>{formatJuice(display.juice)}</div>
        </div>

        <div className={styles.item}>
          <div className={styles.label}>Energy Efficiency</div>
          <div className={styles.value}>100%</div>
        </div>

        <div className={styles.item}>
          <div className={styles.label}>Query Latency</div>
          <div className={styles.value}>{formatFinality(display.finality)}</div>
        </div>
      </div>
    </div>
  );
}
