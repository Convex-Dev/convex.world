import type { ReactNode } from "react";
import styles from "./PageHero.module.css";

interface PageHeroProps {
  className?: string;
  centered?: boolean;
  eyebrow?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
}

/** Shared semantic structure for compact content-page heroes. */
export default function PageHero({ className, centered, eyebrow, title, children }: PageHeroProps) {
  const classes = [styles.hero, centered ? styles.centered : null, className ?? (!centered ? "page-hero" : null)]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={classes}>
      {eyebrow && <span className={styles.label}>{eyebrow}</span>}
      <h1 className={styles.title}>{title}</h1>
      {children}
    </section>
  );
}
