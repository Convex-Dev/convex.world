"use client";

import { useState, useRef, useCallback, type KeyboardEvent, type PointerEvent } from "react";
import styles from "./ReleaseCurveChart.module.css";

// Exact CVM release curve: price = c * x / (1 - x) where c = $100.
const BASE_PRICE_USD = 100;
const MAX_PRICE_USD = 500;
const MAX_FRACTION = MAX_PRICE_USD / (BASE_PRICE_USD + MAX_PRICE_USD); // 5/6 = 83.333%
const MAX_SUPPLY_MILLIONS = 1000;

const VB_WIDTH = 520;
const VB_HEIGHT = 340;
const PLOT_LEFT = 68;
const PLOT_RIGHT = 492;
const PLOT_TOP = 28;
const PLOT_BOTTOM = 280;
const PLOT_W = PLOT_RIGHT - PLOT_LEFT;
const PLOT_H = PLOT_BOTTOM - PLOT_TOP;

const Y_TICKS = [0, 100, 200, 300, 400, 500];
const X_TICKS = [0, 20, 40, 60, 80, 100];

const TABLE_ROWS = [0, 20, 40, 50, 60, 75, 80, 83.3];

const USD_FORMAT = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const SUPPLY_FORMAT = new Intl.NumberFormat("en-GB", {
  maximumFractionDigits: 0,
});

function priceAtFraction(x: number): number {
  const clamped = Math.max(0, Math.min(MAX_FRACTION, x));
  return (BASE_PRICE_USD * clamped) / (1 - clamped);
}

function toX(fraction: number): number {
  return PLOT_LEFT + fraction * PLOT_W;
}

function toY(price: number): number {
  return PLOT_BOTTOM - (price / MAX_PRICE_USD) * PLOT_H;
}

const { CURVE_PATH, AREA_PATH } = (() => {
  const samples = 84;
  const cmds: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const x = (i / samples) * MAX_FRACTION;
    const px = toX(x);
    const py = toY(priceAtFraction(x));
    cmds.push(`${i === 0 ? "M" : "L"}${px.toFixed(2)},${py.toFixed(2)}`);
  }
  const curve = cmds.join(" ");
  const endX = toX(MAX_FRACTION).toFixed(2);
  const area = `${curve} L${endX},${PLOT_BOTTOM} L${PLOT_LEFT},${PLOT_BOTTOM} Z`;
  return { CURVE_PATH: curve, AREA_PATH: area };
})();

const MILESTONES = [
  { pct: 50, x: 0.5, labelXOffset: -10, labelYOffset: -14, anchor: "end" as const },
  { pct: 80, x: 0.8, labelXOffset: -12, labelYOffset: -4, anchor: "end" as const },
];

export default function ReleaseCurveChart() {
  const [selectedPct, setSelectedPct] = useState<number>(50);
  const svgRef = useRef<SVGSVGElement>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return;

    const svgX = ((clientX - rect.left) / rect.width) * VB_WIDTH;
    const fraction = Math.max(0, Math.min(MAX_FRACTION, (svgX - PLOT_LEFT) / PLOT_W));
    setSelectedPct(Math.round(fraction * 100));
  }, []);

  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "mouse" || e.buttons > 0) {
      updateFromClientX(e.clientX);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = Math.min(83, selectedPct + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = Math.max(0, selectedPct - 1);
    else if (e.key === "PageUp") next = Math.min(83, selectedPct + 10);
    else if (e.key === "PageDown") next = Math.max(0, selectedPct - 10);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 83;

    if (next !== null) {
      e.preventDefault();
      setSelectedPct(next);
    }
  };

  const activeFraction = Math.min(MAX_FRACTION, selectedPct / 100);
  const activePrice = priceAtFraction(activeFraction);
  const activeX = toX(activeFraction);
  const activeY = toY(activePrice);
  const supplyMillions = SUPPLY_FORMAT.format(Math.round(activeFraction * MAX_SUPPLY_MILLIONS));

  return (
    <figure className={styles.root}>
      <div className={styles.readout} aria-live="polite">
        <div className={styles.readoutItem}>
          <span className={styles.readoutLabel}>Proportion Released</span>
          <span className={styles.readoutValue}>{selectedPct}%</span>
          <span className={styles.readoutSupply}>({supplyMillions}M CVM)</span>
        </div>
        <div className={styles.readoutItem}>
          <span className={styles.readoutLabel}>Coin Price</span>
          <span className={styles.readoutPrice}>{USD_FORMAT.format(activePrice)}</span>
        </div>
      </div>

      <div
        className={styles.chartWrap}
        role="slider"
        tabIndex={0}
        aria-label="Inspect CVM release curve coin price by proportion released"
        aria-valuemin={0}
        aria-valuemax={83}
        aria-valuenow={selectedPct}
        aria-valuetext={`${selectedPct}% released, coin price ${USD_FORMAT.format(activePrice)}`}
        onKeyDown={handleKeyDown}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_WIDTH} ${VB_HEIGHT}`}
          className={styles.svg}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
        >
          <title>Convex Coin Release Curve</title>
          <desc>
            Plot of price = $100 times x divided by (1 minus x), rising from $0 at 0% released to
            $100 at 50%, $400 at 80%, and approaching infinity asymptotically at 100% (1 billion CVM).
          </desc>

          {/* Horizontal gridlines */}
          {Y_TICKS.map((price) => {
            const y = toY(price);
            return (
              <line
                key={`hy-${price}`}
                x1={PLOT_LEFT}
                y1={y}
                x2={PLOT_RIGHT}
                y2={y}
                className={styles.gridLine}
              />
            );
          })}

          {/* Vertical gridlines */}
          {X_TICKS.slice(0, -1).map((pct) => {
            const x = toX(pct / 100);
            return (
              <line
                key={`vx-${pct}`}
                x1={x}
                y1={PLOT_TOP}
                x2={x}
                y2={PLOT_BOTTOM}
                className={styles.gridLine}
              />
            );
          })}

          {/* 100% hard-cap asymptote */}
          <line
            x1={PLOT_RIGHT}
            y1={PLOT_TOP}
            x2={PLOT_RIGHT}
            y2={PLOT_BOTTOM}
            className={styles.asymptoteLine}
          />
          <text x={PLOT_RIGHT - 6} y={PLOT_TOP + 12} textAnchor="end" className={styles.capLabel}>
            1B cap
          </text>

          {/* Axes */}
          <line x1={PLOT_LEFT} y1={PLOT_BOTTOM} x2={PLOT_RIGHT} y2={PLOT_BOTTOM} className={styles.axisLine} />
          <line x1={PLOT_LEFT} y1={PLOT_TOP} x2={PLOT_LEFT} y2={PLOT_BOTTOM} className={styles.axisLine} />

          {/* Flat non-gradient area tint and primary curve */}
          <path d={AREA_PATH} className={styles.areaFill} />
          <path d={CURVE_PATH} className={styles.curveStroke} />

          {/* Static reference milestones */}
          {MILESTONES.map((m) => {
            const mx = toX(m.x);
            const my = toY(priceAtFraction(m.x));
            return (
              <g key={m.pct}>
                <circle cx={mx} cy={my} r={3.5} className={styles.milestoneRing} />
                <text
                  x={mx + m.labelXOffset}
                  y={my + m.labelYOffset}
                  textAnchor={m.anchor}
                  className={styles.milestoneText}
                >
                  {m.pct}% (${Math.round(priceAtFraction(m.x))})
                </text>
              </g>
            );
          })}

          {/* Interactive crosshair and active curve point */}
          <line x1={activeX} y1={PLOT_TOP} x2={activeX} y2={PLOT_BOTTOM} className={styles.crosshair} />
          <line x1={PLOT_LEFT} y1={activeY} x2={activeX} y2={activeY} className={styles.crosshair} />
          <circle cx={activeX} cy={activeY} r={5.5} className={styles.activePointOuter} />
          <circle cx={activeX} cy={activeY} r={2.25} className={styles.activePointInner} />

          {/* Y-axis ticks */}
          {Y_TICKS.map((price) => (
            <text
              key={`yt-${price}`}
              x={PLOT_LEFT - 10}
              y={toY(price) + 4}
              textAnchor="end"
              className={styles.tickLabel}
            >
              ${price}
            </text>
          ))}

          {/* X-axis ticks */}
          {X_TICKS.map((pct) => (
            <text
              key={`xt-${pct}`}
              x={toX(pct / 100)}
              y={PLOT_BOTTOM + 20}
              textAnchor="middle"
              className={styles.tickLabel}
            >
              {pct}%
            </text>
          ))}

          {/* Axis titles */}
          <text
            x={18}
            y={(PLOT_TOP + PLOT_BOTTOM) / 2}
            textAnchor="middle"
            className={styles.axisTitle}
            transform={`rotate(-90, 18, ${(PLOT_TOP + PLOT_BOTTOM) / 2})`}
          >
            Coin Price
          </text>
          <text
            x={(PLOT_LEFT + PLOT_RIGHT) / 2}
            y={VB_HEIGHT - 10}
            textAnchor="middle"
            className={styles.axisTitle}
          >
            Proportion Released
          </text>
        </svg>
      </div>

      <table className={styles.srOnly}>
        <caption>Convex Coin release curve values</caption>
        <thead>
          <tr>
            <th scope="col">Proportion Released</th>
            <th scope="col">Supply Released (CVM)</th>
            <th scope="col">Coin Price (USD)</th>
          </tr>
        </thead>
        <tbody>
          {TABLE_ROWS.map((pct) => {
            const frac = pct / 100;
            return (
              <tr key={pct}>
                <td>{pct}%</td>
                <td>{SUPPLY_FORMAT.format(Math.round(frac * MAX_SUPPLY_MILLIONS))}M</td>
                <td>{USD_FORMAT.format(priceAtFraction(frac))}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </figure>
  );
}
