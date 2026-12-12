import styles from "./ConvexLogoAnimated.module.css";

const GRID_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

export default function ConvexLogoAnimated() {
  return (
    <div className={styles.container} aria-hidden="true">
      <svg
        className={styles.grid}
        viewBox="0 0 400 400"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {GRID_INDICES.map((i) => (
          <line key={`h${i}`} x1="0" y1={i * 50} x2="400" y2={i * 50} className={styles.gridLine} />
        ))}
        {GRID_INDICES.map((i) => (
          <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="400" className={styles.gridLine} />
        ))}
      </svg>

      <svg className={styles.logoSvg} viewBox="0 0 100 100" aria-hidden="true">
        <polygon
          className={styles.logoHex}
          points="50,5 88.97,27.5 88.97,72.5 50,95 11.03,72.5 11.03,27.5"
          fill="none"
        />
        <line className={styles.logoLine} x1="50" y1="5" x2="50" y2="95" />
        <line className={styles.logoLine} x1="50" y1="95" x2="11.03" y2="27.5" />
        <line className={styles.logoLine} x1="50" y1="95" x2="88.97" y2="27.5" />
      </svg>
    </div>
  );
}
