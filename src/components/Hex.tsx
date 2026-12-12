import type { ComponentProps, ReactNode } from 'react';
import styles from './Hex.module.css';

type HexProps = Omit<ComponentProps<'div'>, 'children'> & {
  width?: number | string;
  height?: number | string;
  children?: ReactNode;
};

export default function Hex({
  width = 100,
  height = 100,
  className,
  children,
  style,
  ...props
}: HexProps) {
  return (
    <div
      {...props}
      className={className ? `${styles.hex} ${className}` : styles.hex}
      style={{ width, height, ...style }}
    >
      <svg
        className={styles.frame}
        viewBox="-60 -60 120 120"
        aria-hidden="true"
        focusable="false"
      >
        <use href="/svg/hex.svg#hex-polygon" />
      </svg>
      {children && <span className={styles.content}>{children}</span>}
    </div>
  );
}
