'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { KeyPair } from '@convex-world/convex-ts';
import styles from './ImportKeyDialog.module.css';

type ImportKeyDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  /** Account's public key (hex) to verify the imported seed matches */
  accountPublicKey: string | null | undefined;
  onImport: (privateKeyHex: string) => void;
};

const norm = (hex: string) => (hex || '').replace(/^0x/i, '').toLowerCase();

export default function ImportKeyDialog({
  isOpen,
  onClose,
  accountPublicKey,
  onImport,
}: ImportKeyDialogProps) {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const reset = useCallback(() => {
    setInput('');
    setError(null);
    setIsVerifying(false);
  }, []);

  useEffect(() => {
    if (isOpen) reset();
  }, [isOpen, reset]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    const opener = document.activeElement;
    const openerParent = opener?.parentElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
      else openerParent?.querySelector<HTMLElement>('input:not(:disabled), button:not(:disabled)')?.focus();
    };
  }, [isOpen]);

  const handleImport = useCallback(async () => {
    setError(null);
    const raw = input.trim().replace(/^0x/i, '').toLowerCase();
    if (raw.length !== 64 || !/^[0-9a-f]+$/.test(raw)) {
      setError('Invalid format: 64 hex characters (0x optional)');
      return;
    }
    if (!accountPublicKey) {
      setError('Account has no public key to verify against');
      return;
    }

    setIsVerifying(true);
    try {
      const kp = KeyPair.fromSeed(raw);
      const derivedHex = kp.publicKeyHex;
      if (norm(derivedHex) !== norm(accountPublicKey)) {
        setError("Key does not match this account's public key");
        return;
      }
      onImport(raw);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to verify key');
    } finally {
      setIsVerifying(false);
    }
  }, [input, accountPublicKey, onImport, onClose]);

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      className={`import-key-dialog-overlay ${styles.dialog}`}
      aria-modal="true"
      aria-labelledby="import-key-dialog-title"
      aria-describedby="import-key-dialog-description"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onKeyDown={(e) => {
        if (e.key !== 'Tab') return;
        const controls = e.currentTarget.querySelectorAll<HTMLElement>('input:not(:disabled), button:not(:disabled)');
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="import-key-dialog-panel" onClick={(e) => e.stopPropagation()}>
        <h2 id="import-key-dialog-title" className="import-key-dialog-title">
          Import private key
        </h2>
        <p id="import-key-dialog-description" className="import-key-dialog-desc">
          Enter the Ed25519 seed (32 bytes, 64 hex characters) for this account. It will be
          verified against the account&apos;s public key.
        </p>
        <input
          type="password"
          aria-label="Private key seed"
          inputMode="text"
          autoComplete="off"
          spellCheck={false}
          placeholder="64 hex characters (0x optional)"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError(null);
          }}
          className="import-key-dialog-input"
          aria-invalid={!!error}
          aria-describedby={error ? 'import-key-dialog-error' : undefined}
        />
        {error && (
          <p id="import-key-dialog-error" className="import-key-dialog-error" role="alert">
            {error}
          </p>
        )}
        <div className="import-key-dialog-actions">
          <button type="button" className="import-key-dialog-btn import-key-dialog-cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="import-key-dialog-btn import-key-dialog-import"
            onClick={handleImport}
            disabled={!input.trim() || isVerifying}
          >
            {isVerifying ? 'Verifying…' : 'Import'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
