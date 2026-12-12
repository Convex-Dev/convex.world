'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { axialToPixel, hexBounds, hexPath, SUPERPOWER_HEXES } from '@/lib/hex';
import { isRevisit } from '@/lib/session';
import { usePrefersReducedMotion } from '@/lib/reduced-motion';
import styles from './HexGridBackground.module.css';

const UNIT = 100;
const GAP = 0.05;
const HEX_SCALE = 0.94;
const CHANNEL_STEP = UNIT * (1 + GAP);
const HEX_PATH = hexPath(UNIT * HEX_SCALE);
const INNER_FACET_PATH = hexPath(UNIT * (HEX_SCALE - 0.08));
const FOCUS_PATH = hexPath(UNIT * (HEX_SCALE - 0.09));

function axialDistance(q1: number, r1: number, q2: number, r2: number): number {
  const dq = q1 - q2;
  const dr = r1 - r2;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

function wrapBalancedLines(text: string): string[] {
  const words = text.split(' ');
  if (words.length <= 1) return [text];

  let bestSplit = 1;
  let bestScore = Infinity;
  for (let i = 1; i < words.length; i++) {
    const leftLen = words.slice(0, i).join(' ').length;
    const rightLen = words.slice(i).join(' ').length;
    const score = Math.max(leftLen, rightLen);
    if (score < bestScore) {
      bestScore = score;
      bestSplit = i;
    }
  }

  return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
}

function hexVertex(cx: number, cy: number, vertexIndex: number, radius: number): { x: number; y: number } {
  const angle = (Math.PI / 180) * (60 * vertexIndex - 90);
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

interface SuperpowerNode {
  key: string;
  q: number;
  r: number;
  x: number;
  y: number;
  titleLines: string[];
  descLines: string[];
  title: string;
  desc: string;
  href: string;
  order: number;
}

interface ContextCell {
  key: string;
  x: number;
  y: number;
  ring: 1 | 2 | 3 | 4;
}

interface JunctionCrosshair {
  id: string;
  d: string;
}

interface LatticeGeometry {
  viewBox: string;
  minX: number;
  minY: number;
  width: number;
  height: number;
  superpowers: SuperpowerNode[];
  contextCells: ContextCell[];
  crosshairs: JunctionCrosshair[];
}

function buildLatticeGeometry(): LatticeGeometry {
  const spCoords = Object.entries(SUPERPOWER_HEXES).map(([key, def]) => {
    const [q, r] = key.split(',').map(Number);
    const { x, y } = axialToPixel(q, r, UNIT, GAP);
    return {
      key,
      q,
      r,
      x,
      y,
      title: def.title,
      desc: def.desc,
      href: def.href,
      order: def.order,
      titleLines: wrapBalancedLines(def.title),
      descLines: wrapBalancedLines(def.desc),
    };
  });

  const spByKey = new Map(spCoords.map((sp) => [sp.key, sp]));

  // Four stepped-opacity context rings extending laterally across ultrawide viewports
  // while keeping vertical span strictly inside the hero bounds
  const contextCells: ContextCell[] = [];
  for (let q = -11; q <= 12; q++) {
    for (let r = -3; r <= 3; r++) {
      const key = `${q},${r}`;
      if (spByKey.has(key)) continue;

      let minDist = Infinity;
      for (const sp of spCoords) {
        const d = axialDistance(q, r, sp.q, sp.r);
        if (d < minDist) minDist = d;
      }

      if (minDist === 1 || minDist === 2) {
        const { x, y } = axialToPixel(q, r, UNIT, GAP);
        contextCells.push({ key, x, y, ring: minDist });
      } else if (minDist >= 3 && minDist <= 5 && r >= -2 && r <= 2) {
        const { x, y } = axialToPixel(q, r, UNIT, GAP);
        contextCells.push({ key, x, y, ring: 3 });
      } else if (minDist >= 6 && minDist <= 9 && r >= -2 && r <= 2) {
        const { x, y } = axialToPixel(q, r, UNIT, GAP);
        contextCells.push({ key, x, y, ring: 4 });
      }
    }
  }

  const seenJunctions = new Set<string>();
  const crosshairs: JunctionCrosshair[] = [];
  const tickLen = 4.5;
  for (const sp of spCoords) {
    for (let i = 0; i < 6; i++) {
      const pt = hexVertex(sp.x, sp.y, i, CHANNEL_STEP);
      const jKey = `${Math.round(pt.x / 4)},${Math.round(pt.y / 4)}`;
      if (seenJunctions.has(jKey)) continue;
      seenJunctions.add(jKey);

      const baseDeg = i % 2 === 0 ? 90 : 30;
      const arms = [baseDeg, baseDeg + 120, baseDeg + 240]
        .map((deg) => {
          const rad = (Math.PI / 180) * deg;
          const x2 = pt.x + tickLen * Math.cos(rad);
          const y2 = pt.y + tickLen * Math.sin(rad);
          return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        })
        .join(' ');
      crosshairs.push({ id: jKey, d: arms });
    }
  }

  const spBounds = hexBounds(spCoords, UNIT);
  const padX = UNIT * 0.9;
  const padY = UNIT * 0.7;
  const minX = spBounds.minX - padX;
  const minY = spBounds.minY - padY;
  const width = spBounds.maxX - spBounds.minX + padX * 2;
  const height = spBounds.maxY - spBounds.minY + padY * 2;

  return {
    viewBox: `${minX.toFixed(1)} ${minY.toFixed(1)} ${width.toFixed(1)} ${height.toFixed(1)}`,
    minX,
    minY,
    width,
    height,
    superpowers: spCoords,
    contextCells,
    crosshairs,
  };
}

export default function HexGridBackground() {
  const router = useRouter();
  const reduceMotion = usePrefersReducedMotion();
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const [skipIntro, setSkipIntro] = useState(false);

  const geometry = useMemo(() => buildLatticeGeometry(), []);

  useEffect(() => {
    if (isRevisit) setSkipIntro(true);
  }, []);

  const activeKey = focusedKey ?? hoveredKey;
  const playIntro = !skipIntro && !reduceMotion;

  const handleNavigate = (event: React.MouseEvent<HTMLAnchorElement>, href: string, isExternal: boolean) => {
    if (
      isExternal ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    router.push(href);
  };

  return (
    <nav className={styles.wrapper} aria-label="Convex superpowers">
      <svg
        viewBox={geometry.viewBox}
        className={styles.svg}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient
            id="hexBgEdgeFade"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1={geometry.minY - 80}
            x2="0"
            y2={geometry.minY + geometry.height + 10}
          >
            <stop offset="0%" stopColor="#000000" />
            <stop offset="16%" stopColor="#ffffff" />
            <stop offset="72%" stopColor="#ffffff" />
            <stop offset="96%" stopColor="#000000" />
            <stop offset="100%" stopColor="#000000" />
          </linearGradient>
          <mask
            id="hexBgFadeMask"
            maskUnits="userSpaceOnUse"
            x={geometry.minX - 3000}
            y={geometry.minY - 260}
            width={geometry.width + 6000}
            height={geometry.height + 420}
          >
            <rect
              x={geometry.minX - 3000}
              y={geometry.minY - 260}
              width={geometry.width + 6000}
              height={geometry.height + 420}
              fill="url(#hexBgEdgeFade)"
            />
          </mask>
        </defs>

        <g className={playIntro ? styles.introGroup : undefined}>
          <g className={styles.bgLayer} aria-hidden="true">
            <g mask="url(#hexBgFadeMask)">
              {geometry.contextCells.map((cell) => (
                <path
                  key={cell.key}
                  d={HEX_PATH}
                  transform={`translate(${cell.x.toFixed(1)}, ${cell.y.toFixed(1)})`}
                  className={
                    cell.ring === 1
                      ? styles.bgHexInner
                      : cell.ring === 2
                        ? styles.bgHexOuter
                        : cell.ring === 3
                          ? styles.bgHexFar
                          : styles.bgHexHorizon
                  }
                />
              ))}
            </g>

            {geometry.crosshairs.map((tick) => (
              <path key={tick.id} d={tick.d} className={styles.crosshair} />
            ))}
          </g>

          <g>
            {geometry.superpowers.map((tile) => {
              const isActive = activeKey === tile.key;
              const isExternal = tile.href.startsWith('http');

              return (
                <g
                  key={tile.key}
                  transform={`translate(${tile.x.toFixed(1)}, ${tile.y.toFixed(1)})`}
                  className={isActive ? styles.tileActive : undefined}
                >
                  <a
                    href={tile.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    aria-label={`${tile.title}: ${tile.desc}`}
                    className={styles.tileLink}
                    onClick={(e) => handleNavigate(e, tile.href, isExternal)}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse') setHoveredKey(tile.key);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === 'mouse') {
                        setHoveredKey((prev) => (prev === tile.key ? null : prev));
                      }
                    }}
                    onFocus={() => setFocusedKey(tile.key)}
                    onBlur={() => setFocusedKey((prev) => (prev === tile.key ? null : prev))}
                  >
                    <g className={styles.tileInteractive}>
                      <path d={HEX_PATH} className={styles.tilePolygon} />
                      <path d={INNER_FACET_PATH} className={styles.tileInnerFacet} />
                      <path d={FOCUS_PATH} className={styles.focusRing} />

                      <g className={styles.titleGroup}>
                        <text className={styles.title} textAnchor="middle" dominantBaseline="middle">
                          {tile.titleLines.length === 1 ? (
                            tile.titleLines[0]
                          ) : (
                            tile.titleLines.map((line, i) => (
                              <tspan key={line} x={0} dy={i === 0 ? '-0.55em' : '1.18em'}>
                                {line}
                                {i < tile.titleLines.length - 1 ? ' ' : ''}
                              </tspan>
                            ))
                          )}
                        </text>
                      </g>

                      <g className={styles.descGroup} aria-hidden="true">
                        <text
                          className={styles.desc}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          y={26}
                        >
                          {tile.descLines.length === 1 ? (
                            tile.descLines[0]
                          ) : (
                            tile.descLines.map((line, i) => (
                              <tspan key={line} x={0} dy={i === 0 ? '-0.52em' : '1.22em'}>
                                {line}
                                {i < tile.descLines.length - 1 ? ' ' : ''}
                              </tspan>
                            ))
                          )}
                        </text>
                      </g>
                    </g>
                  </a>
                </g>
              );
            })}
          </g>
        </g>
      </svg>
    </nav>
  );
}
