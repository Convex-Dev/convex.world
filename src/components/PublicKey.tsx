'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import styles from './PublicKey.module.css';

/**
 * Displays a public key as hex digits with an identicon from {peerUrl}/identicon/{hex}.
 * When value is empty, renders (no key) with no identicon. Clicking a key copies it.
 */
export default function PublicKey({
  value,
  digits = 8,
  peerUrl,
  className,
}: {
  value: string | null | undefined;
  digits?: number;
  /** Peer base URL for identicon (e.g. from useConvex().peerUrl). Omit to hide identicon. */
  peerUrl?: string | null;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hex = (value || '').replace(/^0x/i, '').toLowerCase();
  const hasKey = hex.length > 0;
  const base = (peerUrl || '').replace(/\/$/, '');

  const display = hasKey ? hex.slice(0, digits) : '';
  const truncated = hasKey && hex.length > digits;
  const label = hasKey ? display + (truncated ? '...' : '') : '(no key)';
  const tooltip = hasKey ? `0x${hex}` : '(no key)';

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = useCallback(() => {
    if (!hasKey || !navigator.clipboard) return;
    void navigator.clipboard.writeText(`0x${hex}`).then(() => {
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  }, [hasKey, hex]);

  if (!hasKey) {
    return (
      <span className={className ? `${styles.publicKey} ${className}` : styles.publicKey} title={tooltip}>
        <span className={styles.hex}>{label}</span>
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        className={className ? `${styles.copyButton} ${className}` : styles.copyButton}
        onClick={handleCopy}
        title={copied ? 'Copied public key' : `Copy public key: ${tooltip}`}
        data-copied={copied ? 'true' : undefined}
      >
        {copied ? (
          <Check size={16} className={styles.copiedIcon} aria-hidden="true" />
        ) : base ? (
          // Dynamic peer URLs are not compatible with next/image remote patterns.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`${base}/identicon/${hex}`}
            alt=""
            width={16}
            height={16}
            className={styles.identicon}
          />
        ) : null}
        <span className={styles.hex}>{label}</span>
        <span className="sr-only"> Copy full public key</span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'Copied public key to clipboard' : ''}
      </span>
    </>
  );
}
