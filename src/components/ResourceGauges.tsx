"use client";

import { useState, useEffect, useRef } from "react";
import { Activity, Database, Zap } from "lucide-react";
import { useVizLifecycle } from "@/lib/use-viz-lifecycle";
import styles from "./ResourceGauges.module.css";

interface GaugeProps {
  label: string;
  value: number;
  max: number;
  unit: string;
  color: "juice" | "memory" | "primary";
}

const NUMBER_FORMAT = new Intl.NumberFormat("en-GB");

function Gauge({ label, value, max, unit, color }: GaugeProps) {
  const fraction = Math.max(0, Math.min(value / max, 1));
  const valueTone =
    color === "juice"
      ? styles.toneJuice
      : color === "memory"
        ? styles.toneMemory
        : styles.tonePrimary;
  const fillTone =
    color === "juice"
      ? styles.fillJuice
      : color === "memory"
        ? styles.fillMemory
        : styles.fillPrimary;

  return (
    <div className={styles.gauge}>
      <div className={styles.gaugeHeader}>
        <span className={styles.gaugeLabel}>{label}</span>
        <span className={`${styles.gaugeValue} ${valueTone}`}>
          {NUMBER_FORMAT.format(value)}{" "}
          <span className={styles.gaugeUnit}>{unit}</span>
        </span>
      </div>
      <div
        className={styles.track}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${NUMBER_FORMAT.format(value)} ${unit}`}
      >
        <div
          className={`${styles.fill} ${fillTone}`}
          style={{ transform: `scaleX(${fraction.toFixed(4)})` }}
        />
        <div className={styles.markers} aria-hidden="true">
          {[25, 50, 75].map((mark) => (
            <div key={mark} className={styles.marker} style={{ left: `${mark}%` }} />
          ))}
        </div>
      </div>
      <div className={styles.limits}>
        <span>0</span>
        <span>{NUMBER_FORMAT.format(max)}</span>
      </div>
    </div>
  );
}

const JUICE_MAX = 1000000;
const MEMORY_MAX = 4096;

export default function ResourceGauges() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { shouldAnimate } = useVizLifecycle(containerRef);
  const [juiceUsed, setJuiceUsed] = useState(234567);
  const [memoryUsed, setMemoryUsed] = useState(1847);

  // Pause simulated live readings when off-screen, hidden, or under reduced motion.
  useEffect(() => {
    if (!shouldAnimate) return;

    const interval = setInterval(() => {
      setJuiceUsed((prev) => {
        const delta = Math.floor(Math.random() * 5000) - 1000;
        return Math.max(0, Math.min(JUICE_MAX, prev + delta));
      });
      setMemoryUsed((prev) => {
        const delta = Math.floor(Math.random() * 100) - 30;
        return Math.max(0, Math.min(MEMORY_MAX, prev + delta));
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [shouldAnimate]);

  return (
    <div ref={containerRef} className={styles.panel}>
      <div className={styles.header}>
        <h4 className={styles.heading}>Resource Instrumentation</h4>
        <span className={styles.status}>
          <Activity size={16} strokeWidth={1.75} className={styles.statusIcon} aria-hidden="true" />
          <span className={styles.statusLabel}>Monitoring</span>
        </span>
      </div>

      <div className={styles.grid}>
        <Gauge
          label="Juice Consumption"
          value={juiceUsed}
          max={JUICE_MAX}
          unit="units"
          color="juice"
        />
        <Gauge
          label="Memory Allocation"
          value={memoryUsed}
          max={MEMORY_MAX}
          unit="bytes"
          color="memory"
        />
      </div>

      <div className={styles.info}>
        <div className={styles.infoItem}>
          <Zap size={16} strokeWidth={1.75} className={`${styles.infoIcon} ${styles.toneJuice}`} aria-hidden="true" />
          <span className={styles.infoText}>Juice = predictive compute cost</span>
        </div>
        <div className={styles.infoItem}>
          <Database size={16} strokeWidth={1.75} className={`${styles.infoIcon} ${styles.toneMemory}`} aria-hidden="true" />
          <span className={styles.infoText}>Memory = recyclable storage</span>
        </div>
      </div>
    </div>
  );
}
