import styles from "./Highlights.module.css";

export interface Highlight {
  label: string;
  value: string;
}

interface HighlightsProps {
  items: Highlight[];
}

export default function Highlights({ items }: HighlightsProps) {
  if (items.length === 0) return null;
  return (
    <div className={styles.wrap}>
      <div className={styles.strip} data-count={items.length}>
        {items.map((h) => (
          <div key={h.label} className={styles.item}>
            <span className={styles.value}>{h.value}</span>
            <span className={styles.label}>{h.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
