import { type ReactNode, useId } from "react";
import styles from "./LatticeBackground.module.css";

interface LatticeBackgroundProps {
  contained?: boolean;
  className?: string;
}

export default function LatticeBackground({
  contained = false,
  className,
}: LatticeBackgroundProps) {
  const patternId = useId();
  const rootClass = [
    styles.root,
    contained ? styles.contained : styles.fixed,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={rootClass} aria-hidden="true">
      <svg className={styles.svg} width="100%" height="100%" focusable="false">
        <defs>
          <pattern
            id={patternId}
            x="50%"
            y="50%"
            width="50"
            height="50"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 0 0 V 50 M 0 0 H 50"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

interface LatticeSectionBackdropProps {
  children: ReactNode;
}

export function LatticeSectionBackdrop({ children }: LatticeSectionBackdropProps) {
  return (
    <div className={styles.sectionBackdrop}>
      <LatticeBackground contained />
      {children}
    </div>
  );
}
