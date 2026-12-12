'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { axialToPixel, hexBounds, hexPath, SUPERPOWER_HEXES } from '@/lib/hex';
import styles from './SuperpowerHexTiles.module.css';

const SIZE = 80;
const GAP = 0.08;
const HEX_PATH = hexPath(SIZE * 0.94);
const FOCUS_PATH = hexPath(SIZE * 0.85);

function wrapBalancedLines(text: string): string[] {
  const words = text.split(' ');
  if (words.length <= 1) return [text];

  let bestSplit = 1;
  let bestScore = Infinity;
  for (let i = 1; i < words.length; i++) {
    const score = Math.max(
      words.slice(0, i).join(' ').length,
      words.slice(i).join(' ').length,
    );
    if (score < bestScore) {
      bestScore = score;
      bestSplit = i;
    }
  }
  return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
}

export default function SuperpowerHexTiles() {
  const router = useRouter();
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [focusedKey, setFocusedKey] = useState<string | null>(null);

  const layout = useMemo(() => {
    const positions = Object.entries(SUPERPOWER_HEXES).map(([key, def]) => {
      const [q, r] = key.split(',').map(Number);
      const { x, y } = axialToPixel(q, r, SIZE, GAP);
      return {
        ...def,
        key,
        x,
        y,
        titleLines: wrapBalancedLines(def.title),
        descLines: wrapBalancedLines(def.desc),
      };
    });

    const { minX, minY, maxX, maxY } = hexBounds(positions, SIZE);
    const pad = SIZE * 0.25;
    const viewBox = `${(minX - pad).toFixed(1)} ${(minY - pad).toFixed(1)} ${(maxX - minX + pad * 2).toFixed(1)} ${(maxY - minY + pad * 2).toFixed(1)}`;
    return { positions, viewBox };
  }, []);

  const activeKey = focusedKey ?? hoveredKey;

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
    <nav className={styles.container} aria-label="Convex superpowers">
      <svg
        viewBox={layout.viewBox}
        className={styles.svg}
        preserveAspectRatio="xMidYMid meet"
      >
        <g>
          {layout.positions.map((tile) => {
            const isActive = activeKey === tile.key;
            const isDimmed = activeKey !== null && !isActive;
            const isExternal = tile.href.startsWith('http');

            return (
              <g
                key={tile.key}
                transform={`translate(${tile.x.toFixed(1)}, ${tile.y.toFixed(1)})`}
                className={`${styles.tileGroup} ${isActive ? styles.tileActive : ''} ${isDimmed ? styles.tileDimmed : ''}`}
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
                    <path d={HEX_PATH} className={styles.hex} />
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
                        y={20}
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
      </svg>
    </nav>
  );
}
