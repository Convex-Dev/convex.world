import React from "react";
import styles from "./Card.module.css";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export default function Card({ children, className }: CardProps) {
  return (
    <article className={className ? `${styles.card} ${className}` : styles.card}>
      {children}
    </article>
  );
}
