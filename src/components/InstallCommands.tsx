"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Check, Terminal } from "lucide-react";
import styles from "./InstallCommands.module.css";

function AppleLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11" />
    </svg>
  );
}

function WindowsLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801" />
    </svg>
  );
}

export function CopyBlock({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = useCallback(() => {
    if (!navigator.clipboard) return;
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  }, [text]);

  return (
    <div className={styles.copyBlock}>
      <div
        className={styles.codeScroll}
        tabIndex={0}
        role="region"
        aria-label={`Install command: ${text}`}
      >
        <code className={styles.code}>{text}</code>
      </div>
      <button
        type="button"
        className={styles.copyBtn}
        onClick={handleCopy}
        data-copied={copied ? "true" : undefined}
        aria-label={copied ? "Copied command to clipboard" : `Copy command: ${text}`}
        title={copied ? "Copied" : "Copy to clipboard"}
      >
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Copied command to clipboard" : ""}
      </span>
    </div>
  );
}

export default function InstallCommands() {
  const [host, setHost] = useState("https://convex.world");

  useEffect(() => {
    setHost(window.location.origin);
  }, []);

  return (
    <div className={styles.platforms}>
      <div className={styles.platformCard}>
        <h3 className={styles.platformHeading}>
          <span className={styles.platformIcons} aria-hidden="true">
            <AppleLogo />
            <Terminal size={16} aria-hidden="true" />
          </span>
          <span className={styles.platformLabel}>macOS / Linux</span>
        </h3>
        <CopyBlock text={`curl -fsSL ${host}/install.sh | bash`} />
        <p className={styles.note}>
          Works on macOS, Linux, and Windows via WSL or Git Bash.
        </p>
      </div>
      <div className={styles.platformCard}>
        <h3 className={styles.platformHeading}>
          <span className={styles.platformIcons} aria-hidden="true">
            <WindowsLogo />
          </span>
          <span className={styles.platformLabel}>Windows PowerShell</span>
        </h3>
        <CopyBlock text={`irm ${host}/install.ps1 | iex`} />
        <p className={styles.note}>
          Run in PowerShell. Creates a <code>convex</code> command available
          system-wide.
        </p>
      </div>
    </div>
  );
}
