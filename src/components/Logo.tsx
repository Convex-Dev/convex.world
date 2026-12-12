import type { ComponentProps } from 'react';
import { LOGO_PATHS, MARK_PATHS, MARK_VIEWBOX } from '@/lib/logo-paths';

// Expanded viewBox gives headroom for the upward-nudged hex mark without changing logo-paths.ts.
const OPTICAL_LOGO_VIEWBOX = '0 -1 285 63';

type LogoProps = Omit<ComponentProps<'svg'>, 'viewBox' | 'children'> & {
  /** `logo` is the mark with the CONVEX lettering; `mark` is the hexagon alone. */
  variant?: 'logo' | 'mark';
  title?: string;
};

/**
 * The Convex logo as inline SVG. It takes its colour from CSS `color`, so set
 * that rather than recolouring with filters. Downloadable files live in public/brand/.
 */
export default function Logo({
  variant = 'logo',
  title = 'Convex',
  className = '',
  ...props
}: LogoProps) {
  const isMark = variant === 'mark';
  const composedClassName = className ? `logo ${className}` : 'logo';
  const [hexPath, ...wordmarkPaths] = LOGO_PATHS;

  return (
    <svg
      viewBox={isMark ? MARK_VIEWBOX : OPTICAL_LOGO_VIEWBOX}
      fill="currentColor"
      role="img"
      aria-label={title}
      className={composedClassName}
      {...props}
    >
      {isMark ? (
        MARK_PATHS.map((d) => <path key={d} d={d} />)
      ) : (
        <>
          <g transform="translate(0, -0.85)">
            <path d={hexPath} />
          </g>
          {wordmarkPaths.map((d) => (
            <path key={d} d={d} />
          ))}
        </>
      )}
    </svg>
  );
}
