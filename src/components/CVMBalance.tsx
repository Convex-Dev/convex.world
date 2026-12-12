'use client';

import styles from './CVMBalance.module.css';

/**
 * Displays a raw CVM balance in the format XX.000000000.
 * Value is in copper (one billionth of a CVM): 1 CVM = 10^9 copper.
 */
export default function CVMBalance({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const raw = Math.max(0, Number(value) || 0);
  const whole = Math.floor(raw / 1e9);
  const frac = Math.floor(raw % 1e9);
  const fracStr = String(frac).padStart(9, '0');
  const wholeFormatted = whole.toLocaleString('en-US', { maximumFractionDigits: 0 });

  return (
    <span className={className ? `${styles.balance} ${className}` : styles.balance}>
      <span className={styles.whole}>{wholeFormatted}</span>
      <span className={styles.frac}>.{fracStr}</span>
    </span>
  );
}
