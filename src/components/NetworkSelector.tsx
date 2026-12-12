'use client';

import { useState, useRef, useEffect, useCallback, useId } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useConvex } from '@/contexts/ConvexContext';
import { PROTONET_PEER_URL, TESTNET_PEER_URL } from '@/lib/networks';
import styles from './NetworkSelector.module.css';

const PRESETS: { label: string; url: string }[] = [
  { label: 'Protonet (convex.live)', url: PROTONET_PEER_URL },
  { label: 'Testnet', url: TESTNET_PEER_URL },
];

function normalizeUrl(u: string): string {
  return (u || '').trim().replace(/\/$/, '');
}

export default function NetworkSelector() {
  const { peerUrl, setPeerUrl } = useConvex();
  const [open, setOpen] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const popoverId = useId();

  const normalized = normalizeUrl(peerUrl);
  const preset = PRESETS.find((p) => normalizeUrl(p.url) === normalized);
  const displayLabel = preset ? preset.label : 'Custom';

  const closeAndFocusTrigger = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (open && !preset) setCustomInput(peerUrl);
    else if (!open) setCustomInput('');
  }, [open, preset, peerUrl]);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (wrapRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeAndFocusTrigger();
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closeAndFocusTrigger]);

  const applyCustom = useCallback(() => {
    const v = customInput.trim();
    if (v) {
      setPeerUrl(v);
      closeAndFocusTrigger();
    }
  }, [customInput, setPeerUrl, closeAndFocusTrigger]);

  const handleListboxKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = optionRefs.current.findIndex((el) => el === document.activeElement);
    if (currentIndex === -1) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      optionRefs.current[(currentIndex + 1) % PRESETS.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      optionRefs.current[(currentIndex - 1 + PRESETS.length) % PRESETS.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      optionRefs.current[PRESETS.length - 1]?.focus();
    }
  };

  return (
    <div
      className={styles.selector}
      ref={wrapRef}
      onBlur={(e) => {
        if (open && e.relatedTarget && !wrapRef.current?.contains(e.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={popoverId}
        title={peerUrl}
      >
        <span className={styles.label}>{displayLabel}</span>
        <span className="sr-only">, select network</span>
        <ChevronDown size={16} className={styles.chevron} aria-hidden="true" />
      </button>

      {open && (
        <div id={popoverId} className={styles.popover} role="region" aria-label="Network selection">
          <div
            className={styles.listbox}
            role="listbox"
            aria-label="Network presets"
            onKeyDown={handleListboxKeyDown}
          >
            {PRESETS.map((p, i) => {
              const selected = normalizeUrl(p.url) === normalized;
              return (
                <button
                  key={p.url}
                  ref={(el) => {
                    optionRefs.current[i] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={styles.option}
                  onClick={() => {
                    setPeerUrl(p.url);
                    closeAndFocusTrigger();
                  }}
                >
                  <span className={styles.optionLabel}>{p.label}</span>
                  {selected && <Check size={16} className={styles.checkIcon} aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <form
            className={styles.customForm}
            onSubmit={(e) => {
              e.preventDefault();
              applyCustom();
            }}
          >
            <input
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              placeholder="Custom peer URL"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className={styles.input}
              aria-label="Custom peer URL"
            />
            <button
              type="submit"
              className={styles.applyBtn}
              disabled={!customInput.trim()}
            >
              Use
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
