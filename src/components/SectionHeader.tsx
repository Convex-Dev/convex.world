import { ReactNode } from "react";
import styles from "./SectionHeader.module.css";

interface SectionHeaderProps {
  /** Retained for backwards compatibility with callers; section indices are omitted. */
  number?: string;
  title: string;
  subtitle?: ReactNode;
}

export default function SectionHeader({ title, subtitle }: SectionHeaderProps) {
  return (
    <header className={styles.header}>
      <h2 className={styles.title}>{title}</h2>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </header>
  );
}
