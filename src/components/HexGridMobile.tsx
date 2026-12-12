'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SQRT3, hexBounds, hexPath, SUPERPOWER_HEXES } from '@/lib/hex';
import { isRevisit } from '@/lib/session';
import { usePrefersReducedMotion } from '@/lib/reduced-motion';
import styles from './HexGridMobile.module.css';

const UNIT = 66;
const GAP = 0.045;
const HEX_SCALE = 0.95;
const HEX_PATH = hexPath(UNIT * HEX_SCALE);
const FOCUS_PATH = hexPath(UNIT * (HEX_SCALE - 0.09));

// Compact 3x3 staggered hexagonal cluster (zero orphan tile, fits cleanly on one phone screen)
const MOBILE_SLOTS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [1, 0],
  [2, 0],
  [0.5, 1],
  [1.5, 1],
  [2.5, 1],
  [0, 2],
  [1, 2],
  [2, 2],
];

// Subtle flanking context hexes framing the staggered rows
const CONTEXT_SLOTS: ReadonlyArray<readonly [number, number]> = [
  [-0.5, 1],
  [3, 0],
  [3, 2],
];

function titleLines(title: string): string[] {
  const words = title.split(' ');
  if (words.length <= 1) return [title];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

function slotToPixel(col: number, row: number): { x: number; y: number } {
  const gapFactor = 1 + GAP;
  return {
    x: col * SQRT3 * UNIT * gapFactor,
    y: row * 1.5 * UNIT * gapFactor,
  };
}

export default function HexGridMobile() {
  const router = useRouter();
  const reduceMotion = usePrefersReducedMotion();
  const [skipIntro, setSkipIntro] = useState(false);

  useEffect(() => {
    if (isRevisit) setSkipIntro(true);
  }, []);

  const layout = useMemo(() => {
    const ordered = Object.entries(SUPERPOWER_HEXES)
      .map(([key, def]) => ({ key, ...def }))
      .sort((a, b) => a.order - b.order);

    const tiles = ordered.map((item, idx) => {
      const [col, row] = MOBILE_SLOTS[idx];
      const { x, y } = slotToPixel(col, row);
      return {
        ...item,
        x,
        y,
        lines: titleLines(item.title),
      };
    });

    const contextHexes = CONTEXT_SLOTS.map(([col, row], idx) => ({
      id: `ctx-${idx}`,
      ...slotToPixel(col, row),
    }));

    const maxNeighborDist = SQRT3 * UNIT * (1 + GAP) * 1.08;
    const bridges: Array<{ id: string; x1: number; y1: number; x2: number; y2: number }> = [];
    for (let i = 0; i < tiles.length; i++) {
      for (let j = i + 1; j < tiles.length; j++) {
        const dx = tiles[j].x - tiles[i].x;
        const dy = tiles[j].y - tiles[i].y;
        const dist = Math.hypot(dx, dy);
        if (dist <= maxNeighborDist) {
          const mx = (tiles[i].x + tiles[j].x) / 2;
          const my = (tiles[i].y + tiles[j].y) / 2;
          const halfSpan = 6.5;
          bridges.push({
            id: `${tiles[i].key}-${tiles[j].key}`,
            x1: mx - (dx / dist) * halfSpan,
            y1: my - (dy / dist) * halfSpan,
            x2: mx + (dx / dist) * halfSpan,
            y2: my + (dy / dist) * halfSpan,
          });
        }
      }
    }

    const bounds = hexBounds(tiles, UNIT);
    const padX = 10;
    const padY = 10;
    const minX = bounds.minX - padX;
    const minY = bounds.minY - padY;
    const width = bounds.maxX - bounds.minX + padX * 2;
    const height = bounds.maxY - bounds.minY + padY * 2;

    return {
      viewBox: `${minX.toFixed(1)} ${minY.toFixed(1)} ${width.toFixed(1)} ${height.toFixed(1)}`,
      tiles,
      contextHexes,
      bridges,
    };
  }, []);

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
        viewBox={layout.viewBox}
        className={styles.svg}
        preserveAspectRatio="xMidYMid meet"
      >
        <g className={playIntro ? styles.introGroup : undefined}>
          <g className={styles.bgLayer} aria-hidden="true">
            {layout.contextHexes.map((ctx) => (
              <path
                key={ctx.id}
                d={HEX_PATH}
                transform={`translate(${ctx.x.toFixed(1)}, ${ctx.y.toFixed(1)})`}
                className={styles.bgHex}
              />
            ))}
            {layout.bridges.map((b) => (
              <line
                key={b.id}
                x1={b.x1.toFixed(1)}
                y1={b.y1.toFixed(1)}
                x2={b.x2.toFixed(1)}
                y2={b.y2.toFixed(1)}
                className={styles.bridge}
              />
            ))}
          </g>

          <g>
            {layout.tiles.map((tile) => {
              const isExternal = tile.href.startsWith('http');

              return (
                <g
                  key={tile.key}
                  transform={`translate(${tile.x.toFixed(1)}, ${tile.y.toFixed(1)})`}
                >
                  <a
                    href={tile.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    aria-label={`${tile.title}: ${tile.desc}`}
                    className={styles.tileLink}
                    onClick={(e) => handleNavigate(e, tile.href, isExternal)}
                  >
                    <g className={styles.tileInteractive}>
                      <path d={HEX_PATH} className={styles.tilePolygon} />
                      <path d={FOCUS_PATH} className={styles.focusRing} />
                      <text className={styles.title} textAnchor="middle" dominantBaseline="middle">
                        {tile.lines.length === 1 ? (
                          tile.lines[0]
                        ) : (
                          tile.lines.map((line, i) => (
                            <tspan key={line} x={0} dy={i === 0 ? '-0.55em' : '1.18em'}>
                              {line}
                              {i < tile.lines.length - 1 ? ' ' : ''}
                            </tspan>
                          ))
                        )}
                      </text>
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
