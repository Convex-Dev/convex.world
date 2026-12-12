'use client';

import { useState, useCallback, useEffect, useRef, type RefObject } from 'react';
import { KeyPair } from '@convex-world/convex-ts';
import styles from './ImportKeyDialog.module.css';

type ImportKeyDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  /** Account's public key (hex) to verify the imported seed matches */
  accountPublicKey: string | null | undefined;
  onImport: (privateKeyHex: string) => void;
  /** Optional fallback focus target if the opener unmounted before close */
  returnFocusRef?: RefObject<HTMLElement | null>;
};

const norm = (hex: string) => (hex || '').replace(/^0x/i, '').toLowerCase();

export default function ImportKeyDialog({
  isOpen,
  onClose,
  accountPublicKey,
  onImport,
  returnFocusRef,
}: ImportKeyDialogProps) {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const reset = useCallback(() => {
    setInput('');
    setError(null);
    setIsVerifying(false);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      reset();
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (!dialog.open) {
        dialog.showModal();
      }
      inputRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
      const target = previousFocusRef.current?.isConnected
        ? previousFocusRef.current
        : returnFocusRef?.current;
      target?.focus();
      previousFocusRef.current = null;
    }
  }, [isOpen, reset, returnFocusRef]);

  useEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  const handleImport = useCallback(async () => {
    setError(null);
    const raw = input.trim().replace(/^0x/i, '').toLowerCase();
    if (raw.length !== 64 || !/^[0-9a-f]+$/.test(raw)) {
      setError('Invalid format: 64 hex characters (0x optional)');
      inputRef.current?.focus();
      return;
    }
    if (!accountPublicKey) {
      setError('Account has no public key to verify against');
      inputRef.current?.focus();
      return;
    }

    setIsVerifying(true);
    try {
      const kp = KeyPair.fromSeed(raw);
      const derivedHex = kp.publicKeyHex;
      if (norm(derivedHex) !== norm(accountPublicKey)) {
        setError("Key does not match this account's public key");
        inputRef.current?.focus();
        return;
      }
      onImport(raw);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to verify key');
      inputRef.current?.focus();
    } finally {
      setIsVerifying(false);
    }
  }, [input, accountPublicKey, onImport, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleImport();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="import-key-dialog-title"
      aria-describedby="import-key-dialog-desc"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {isOpen && (
        <div className={styles.panel}>
          <h2 id="import-key-dialog-title" className={styles.title}>
            Import private key
          </h2>
          <p id="import-key-dialog-desc" className={styles.desc}>
            Enter the Ed25519 seed (32 bytes, 64 hex characters) for this account. It will be
            verified against the account&apos;s public key.
          </p>
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <label htmlFor="import-key-dialog-input" className="sr-only">
              Ed25519 private key (64 hex characters)
            </label>
            <input
              ref={inputRef}
              id="import-key-dialog-input"
              name="privateKey"
              type="password"
              inputMode="text"
              autoComplete="off"
              spellCheck={false}
              placeholder="64 hex characters (0x optional)"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setError(null);
              }}
              className={styles.input}
              aria-label="Ed25519 private key (64 hex characters)"
              aria-invalid={!!error}
              aria-describedby={
                error ? 'import-key-dialog-error import-key-dialog-desc' : 'import-key-dialog-desc'
              }
            />
            {error && (
              <p id="import-key-dialog-error" className={styles.error} role="alert">
                {error}
              </p>
            )}
            <div className={styles.actions}>
              <button
                type="button"
                className={`${styles.btn} ${styles.cancelBtn}`}
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`${styles.btn} ${styles.importBtn}`}
                disabled={isVerifying}
              >
                {isVerifying ? 'Verifying…' : 'Import'}
              </button>
            </div>
          </form>
        </div>
      )}
    </dialog>
  );
}
