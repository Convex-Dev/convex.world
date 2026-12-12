'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Key,
  MoreVertical,
  Copy,
  RefreshCw,
  UserPlus,
  Info,
  Check,
  Wifi,
  WifiOff,
  AlertCircle,
  Zap,
  Trash2,
} from 'lucide-react';
import CVMBalance from '@/components/CVMBalance';
import ImportKeyDialog from '@/components/ImportKeyDialog';
import NetworkSelector from '@/components/NetworkSelector';
import PublicKey from '@/components/PublicKey';
import { useConvex } from '@/contexts/ConvexContext';
import { useWalletOptional } from '@/contexts/WalletContext';
import { KeyPair } from '@convex-world/convex-ts';
import { type AccountInfo, type ConvexResponse } from '@/lib/convex-api';
import styles from './ReplSandbox.module.css';

interface ReplLine {
  id: number;
  type: 'input' | 'output' | 'error' | 'system';
  content: string;
  /** ConvexResponse when this line is from a query/transact (output or error). */
  result?: ConvexResponse;
}

function contentFromConvexResponse(r: ConvexResponse): string {
  if (r.errorCode) {
    const text =
      (typeof r.value === 'string' && r.value) ||
      (typeof r.result === 'string' && r.result) ||
      '';
    return text ? `${r.errorCode}: ${text}` : r.errorCode;
  }
  if (r.value === null || r.value === undefined) {
    if (typeof r.result === 'string') return r.result || 'nil';
    return 'nil';
  }
  if (typeof r.value === 'string') return r.value;
  if (typeof r.value === 'object') return JSON.stringify(r.value, null, 2);
  return String(r.value);
}

const QUERY_EXAMPLES: { heading: string; code: string; description: string }[] = [
  { heading: 'Calculation', code: '(+ 1 2)', description: 'Simple arithmetic' },
  { heading: 'Account balance', code: '(balance #12)', description: 'Get an account balance' },
  { heading: 'Account details', code: '(account #13)', description: 'Get account details' },
  { heading: 'Resolve CNS', code: '@convex.fungible', description: 'resolve a CNS address' },
];

const TRANSACT_EXAMPLES: { heading: string; code: string; description: string }[] = [
  { heading: 'Send CVM', code: '(transfer #12 1000000)', description: 'send 0.001 CVM to recipient' },
  {
    heading: 'Create account',
    code: '(create-account 0x1d82380b9fd19ff699c96f286b1fa3badd86ba705a1b1e15cd654a678bfd2007)',
    description: 'create a new account with the given public key',
  },
];

export default function ReplSandbox() {
  const [history, setHistory] = useState<ReplLine[]>([]);
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [totalJuice, setTotalJuice] = useState(0);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [mode, setMode] = useState<'query' | 'transact'>('query');
  const [accountDetails, setAccountDetails] = useState<AccountInfo | null>(null);
  const [accountLoading, setAccountLoading] = useState(false);
  const [showAccountInfo, setShowAccountInfo] = useState(false);
  const [showImportKey, setShowImportKey] = useState(false);
  const [lastNetworkError, setLastNetworkError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [openResultId, setOpenResultId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const accountInfoPopoverRef = useRef<HTMLDivElement>(null);
  const accountInfoBtnRef = useRef<HTMLButtonElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { convex, setAddress, setKeyPair, address, keyPair, peerUrl } = useConvex();
  const wallet = useWalletOptional();

  const norm = (hex: string) => (hex || '').replace(/^0x/i, '').toLowerCase();
  const hasMatchingKey =
    accountDetails?.publicKey &&
    wallet?.publicKeys.some((pk) => norm(pk) === norm(accountDetails.publicKey!));

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Debounce account lookups while the address or network changes.
  useEffect(() => {
    const addr = address ?? '';
    if (!addr) {
      setAccountDetails(null);
      setAccountLoading(false);
      return;
    }
    setAccountLoading(true);
    const t = setTimeout(async () => {
      const info = await convex.getAccountInfo(addr);
      setAccountDetails(info);
      setAccountLoading(false);
    }, 400);
    return () => clearTimeout(t);
  }, [address, convex, peerUrl]);

  const refreshAccount = useCallback(async () => {
    const addr = address ?? '';
    if (!addr) return;
    setAccountLoading(true);
    const info = await convex.getAccountInfo(addr);
    setAccountDetails(info);
    setAccountLoading(false);
  }, [address, convex]);

  const addHistory = useCallback((line: Omit<ReplLine, 'id'>) => {
    setHistory((prev) => [...prev, { ...line, id: prev.length }]);
  }, []);

  // Close account info popover on outside click or Escape.
  useEffect(() => {
    if (!showAccountInfo) return;
    const onMouseDown = (e: MouseEvent) => {
      if (accountInfoPopoverRef.current?.contains(e.target as Node)) return;
      const btn = (e.target as HTMLElement)?.closest?.('button[data-account-info-toggle]');
      if (btn) return;
      setShowAccountInfo(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowAccountInfo(false);
        accountInfoBtnRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [showAccountInfo]);

  // Connect to peer on mount and network switch, discarding stale in-flight calls.
  useEffect(() => {
    let cancelled = false;
    const bracket = ` [${convex.getPeerHostname()}]`;

    const connect = async () => {
      const status = await convex.getNetworkStatus();
      if (cancelled) return;
      if (status) {
        setIsConnected(true);
        addHistory({ type: 'system', content: `;; Connected${bracket}` });
      } else {
        addHistory({ type: 'error', content: `;; Could not connect to network — using offline mode${bracket}` });
      }
    };
    connect();
    return () => {
      cancelled = true;
    };
  }, [addHistory, convex, peerUrl]);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [history]);

  // Close result-details popover on outside click or Escape.
  useEffect(() => {
    if (openResultId == null) return;
    const onMouseDown = (e: MouseEvent) => {
      if ((e.target as HTMLElement)?.closest?.('[data-result-info]')) return;
      setOpenResultId(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpenResultId(null);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openResultId]);

  const execute = useCallback(
    async (source: string, execMode: 'query' | 'transact'): Promise<ConvexResponse> => {
      setIsExecuting(true);
      const resp =
        execMode === 'transact' ? await convex.transact(source) : await convex.query(source);
      setIsExecuting(false);
      return resp;
    },
    [convex]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isExecuting) return;

    const trimmed = input.trim();
    addHistory({ type: 'input', content: trimmed });
    setCommandHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);
    setInput('');

    const resp = await execute(trimmed, mode);
    const content = contentFromConvexResponse(resp);
    const isError = !!resp.errorCode;

    if (isError && (resp.errorCode === 'NETWORK' || resp.errorCode === 'PEER_ERROR')) {
      setLastNetworkError(content || resp.errorCode || 'Network error');
    } else if (!isError) {
      setLastNetworkError(null);
    }

    addHistory({ type: isError ? 'error' : 'output', content, result: resp });

    if (!isError) {
      const juice =
        typeof resp.info?.juice === 'number' ? resp.info.juice : Math.max(10, trimmed.length * 2);
      setTotalJuice((prev) => prev + juice);
      if (mode === 'transact') refreshAccount();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.target !== inputRef.current) return;

    if (e.key === 'Enter') {
      e.preventDefault();
      inputRef.current?.form?.requestSubmit();
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || '');
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  };

  const clearHistory = () => {
    setHistory([{ id: 0, type: 'system', content: 'Session cleared' }]);
    setTotalJuice(0);
  };

  const copyAddress = () => {
    if (accountDetails?.address && navigator.clipboard) {
      void navigator.clipboard.writeText(`#${accountDetails.address}`).then(() => {
        setStatusAnnouncement('Copied address to clipboard');
      }).catch(() => {});
      setShowAccountInfo(false);
      accountInfoBtnRef.current?.focus();
    }
  };

  const handleConnect = () => {
    if (hasMatchingKey && accountDetails?.publicKey && wallet) {
      const pk = wallet.publicKeys.find((p) => norm(p) === norm(accountDetails!.publicKey!));
      const seed = pk ? wallet.getSeed(pk) : undefined;
      if (seed) {
        const kp = KeyPair.fromSeed(seed);
        setKeyPair(kp);
        return;
      }
    }
    if (accountDetails?.publicKey) {
      setShowImportKey(true);
    }
  };

  const handleCreateAccount = async () => {
    if (!wallet || isCreating) return;
    setIsCreating(true);
    try {
      const kp = KeyPair.generate();
      const pubHex = kp.publicKeyHex;
      const seedHex = kp.privateKeyHex;
      wallet.addKeyFromKeypair(pubHex, seedHex);

      const res = await convex.createAccount(kp);
      if ('errorCode' in res) {
        addHistory({ type: 'error', content: `;; Create account failed: ${res.errorMessage}` });
        return;
      }
      setAddress(res.address);
      setKeyPair(kp);
      const faucetStr =
        typeof res.faucetAmount === 'number' && res.faucetAmount > 0
          ? ` (${(res.faucetAmount / 1e9).toFixed(9).replace(/\.?0+$/, '') || '0'} CVM from faucet)`
          : '';
      addHistory({ type: 'system', content: `;; Created account #${res.address}${faucetStr}` });
    } catch (e) {
      addHistory({
        type: 'error',
        content: `;; ${e instanceof Error ? e.message : 'Create account failed'}`,
      });
    } finally {
      setIsCreating(false);
    }
  };

  const statusText = lastNetworkError
    ? 'Connection error'
    : isConnected
      ? 'Connected'
      : 'Disconnected';

  const statusTitle = lastNetworkError
    ? `Error: ${lastNetworkError}`
    : isConnected
      ? 'Connected'
      : 'Disconnected';

  const lineTypeClass: Record<ReplLine['type'], string> = {
    input: styles.lineInput,
    output: styles.lineOutput,
    error: styles.lineError,
    system: styles.lineSystem,
  };

  return (
    <div className={styles.sandbox}>
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.title}>
            <span>Convex REPL</span>
            {isExecuting && <span className={styles.executing}>...</span>}
          </div>
          <div className={styles.stats}>
            <span className={styles.statusWrap} title={statusTitle}>
              {lastNetworkError ? (
                <AlertCircle
                  size={16}
                  className={`${styles.statusIcon} ${styles.statusError}`}
                  aria-hidden="true"
                />
              ) : isConnected ? (
                <Wifi
                  size={16}
                  className={`${styles.statusIcon} ${styles.statusConnected}`}
                  aria-hidden="true"
                />
              ) : (
                <WifiOff
                  size={16}
                  className={`${styles.statusIcon} ${styles.statusDisconnected}`}
                  aria-hidden="true"
                />
              )}
              <span className="sr-only">{statusText}</span>
              <NetworkSelector />
            </span>
            <span className={styles.juice}>
              <Zap size={16} className={styles.btnIcon} aria-hidden="true" />
              <span className={styles.labelTrim}>{totalJuice.toLocaleString()}</span>
            </span>
          </div>
        </div>

        <div className={styles.accountLine}>
          <div className={styles.addressField}>
            <span className={styles.addressPrefix} aria-hidden="true">#</span>
            <input
              type="text"
              value={address ?? ''}
              onChange={(e) => setAddress(e.target.value.replace(/\D/g, '') || null)}
              placeholder="Address"
              className={styles.addressInput}
              style={{ width: `calc(${Math.min(22, Math.max(9, (address?.length ?? 0) + 1))}ch + 4ch)` }}
              autoComplete="off"
              spellCheck={false}
              aria-label="Address"
            />
          </div>
          <span className={styles.accountKey} title="Public key">
            <PublicKey value={accountDetails?.publicKey} peerUrl={peerUrl} />
          </span>
          <span className={styles.accountBalance} title="Account balance (CVM)">
            {accountDetails ? (
              <>
                <CVMBalance value={accountDetails.balance} /> CVM
              </>
            ) : (
              <span className={styles.accountMuted}>—</span>
            )}
          </span>

          <div className={styles.accountActions}>
            {keyPair && (
              <button
                type="button"
                className={`${styles.utilityBtn} ${styles.utilityBtnActive}`}
                onClick={() => setKeyPair(null)}
                title="Stop using your current key"
              >
                <Key size={16} className={styles.btnIcon} aria-hidden="true" />
                <span className={styles.labelTrim}>Disconnect</span>
              </button>
            )}
            {!keyPair && accountDetails?.publicKey && (
              <button
                type="button"
                className={styles.utilityBtn}
                onClick={handleConnect}
                title={
                  hasMatchingKey
                    ? 'Use wallet key for Transact'
                    : 'Import private key for Transact'
                }
              >
                <Key size={16} className={styles.btnIcon} aria-hidden="true" />
                <span className={styles.labelTrim}>Connect</span>
              </button>
            )}
            {(!address || !keyPair) && (
              <button
                type="button"
                className={styles.utilityBtn}
                onClick={handleCreateAccount}
                disabled={!wallet || isCreating}
                title="Create a new account (Test networks with faucet enabled only)"
              >
                <UserPlus size={16} className={styles.btnIcon} aria-hidden="true" />
                <span className={styles.labelTrim}>
                  {isCreating ? 'Creating…' : 'Create account'}
                </span>
              </button>
            )}
            <button
              type="button"
              className={styles.iconBtn}
              onClick={refreshAccount}
              disabled={!address || accountLoading}
              title="Refresh account details"
              aria-label="Refresh account details"
            >
              <RefreshCw size={16} aria-hidden="true" />
            </button>
            <div className={styles.accountInfoWrap} ref={accountInfoPopoverRef}>
              <button
                ref={accountInfoBtnRef}
                type="button"
                className={styles.iconBtn}
                data-account-info-toggle
                onClick={() => setShowAccountInfo((v) => !v)}
                title="Account info & options"
                aria-label="Account info and options"
                aria-expanded={showAccountInfo}
                aria-haspopup="true"
                disabled={!accountDetails}
              >
                <MoreVertical size={16} aria-hidden="true" />
              </button>
              {showAccountInfo && accountDetails && (
                <div
                  className={styles.accountInfoPopover}
                  role="region"
                  aria-label="Account details"
                >
                  <div className={styles.accountInfoGrid}>
                    <span className={styles.accountInfoLabel}>Address</span>
                    <code className={styles.accountInfoValue}>#{accountDetails.address}</code>
                    <span className={styles.accountInfoLabel}>Balance</span>
                    <span className={styles.accountInfoValue}>
                      <CVMBalance value={accountDetails.balance} /> CVM
                    </span>
                    <span className={styles.accountInfoLabel}>Memory</span>
                    <span className={styles.accountInfoValue}>
                      {accountDetails.memorySize.toLocaleString()} bytes
                    </span>
                    <span className={styles.accountInfoLabel}>Sequence</span>
                    <span className={styles.accountInfoValue}>{accountDetails.sequence}</span>
                    <span className={styles.accountInfoLabel}>Type</span>
                    <span className={styles.accountInfoValue}>{accountDetails.type}</span>
                    {accountDetails.publicKey && (
                      <>
                        <span className={styles.accountInfoLabel}>Key</span>
                        <code className={styles.accountInfoValue}>
                          {accountDetails.publicKey}
                        </code>
                      </>
                    )}
                  </div>
                  <div className={styles.accountInfoActions}>
                    <button type="button" className={styles.utilityBtn} onClick={copyAddress}>
                      <Copy size={16} className={styles.btnIcon} aria-hidden="true" />
                      <span className={styles.labelTrim}>Copy address</span>
                    </button>
                    {accountDetails.publicKey && !keyPair && (
                      <button
                        type="button"
                        className={styles.utilityBtn}
                        onClick={() => {
                          setShowImportKey(true);
                          setShowAccountInfo(false);
                        }}
                        title="Import private key for Transact"
                      >
                        <Key size={16} className={styles.btnIcon} aria-hidden="true" />
                        <span className={styles.labelTrim}>Import key</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className={styles.utilityBtn}
                      onClick={refreshAccount}
                      disabled={accountLoading}
                      title="Refresh account details"
                    >
                      <RefreshCw size={16} className={styles.btnIcon} aria-hidden="true" />
                      <span className={styles.labelTrim}>Refresh</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.outputWrap}>
        <button
          type="button"
          onClick={clearHistory}
          className={styles.clearBtn}
          title="Clear session"
          aria-label="Clear session"
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
        <div
          className={styles.output}
          ref={outputRef}
          tabIndex={0}
          role="log"
          aria-label="REPL output"
          aria-live="polite"
        >
          {history.map((line) => (
            <div key={line.id} className={`${styles.line} ${lineTypeClass[line.type]}`}>
              {line.type === 'input' && <span className={styles.prompt}>λ&gt;</span>}
              {line.type === 'output' && <span className={styles.prompt}>=&gt;</span>}
              {line.type === 'error' && <span className={styles.prompt}>!!</span>}
              <span className={styles.content}>{line.content}</span>
              {line.result && (
                <span className={styles.lineResultWrap} data-result-info>
                  {!line.result.errorCode && (
                    <span className={styles.lineMetrics}>
                      <span className={styles.lineJuice}>
                        <Zap size={14} className={styles.btnIcon} aria-hidden="true" />
                        <span className={styles.labelTrim}>
                          {(line.result.info?.juice ?? 0).toLocaleString()}
                        </span>
                      </span>
                      {typeof line.result?.latencyMs === 'number' && (
                        <span className={styles.lineLatency}>{line.result.latencyMs}ms</span>
                      )}
                    </span>
                  )}
                  <button
                    type="button"
                    className={styles.lineInfoBtn}
                    onClick={() => setOpenResultId((id) => (id === line.id ? null : line.id))}
                    title="Response details"
                    aria-label="Response details"
                    aria-expanded={openResultId === line.id}
                  >
                    <Info size={16} aria-hidden="true" />
                  </button>
                  {openResultId === line.id && (
                    <div className={styles.resultPopover}>
                      <pre>{JSON.stringify(line.result, null, 2)}</pre>
                    </div>
                  )}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className={styles.inputForm}>
        <div className={styles.commandInputWrap}>
          <span className={styles.inputPrompt} aria-hidden="true">λ&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'query' ? 'Query (read-only)...' : 'Transact (requires account)...'
            }
            className={styles.commandInput}
            aria-label="Convex Lisp expression"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <div className={styles.inputControls}>
          <div className={styles.modeSelector} role="group" aria-label="Execution mode">
            <button
              type="button"
              className={styles.modeBtn}
              aria-pressed={mode === 'query'}
              onClick={() => setMode('query')}
              title="Run a read-only operation. Cannot modify state. Zero fees!"
            >
              Query
            </button>
            <button
              type="button"
              className={styles.modeBtn}
              aria-pressed={mode === 'transact'}
              onClick={() => setMode('transact')}
              title="Execute a signed transaction. Requires an account with the correct private key. Transaction fees are charged"
            >
              Transact
            </button>
          </div>
          <button
            type="submit"
            className={styles.runBtn}
            disabled={!input.trim() || isExecuting}
            title="Run expression (Enter)"
          >
            Run
          </button>
        </div>
      </form>

      <section className={styles.examples} aria-label="Examples">
        <div className={styles.examplesGroup}>
          <h4 className={styles.examplesMode}>
            {mode === 'query' ? 'Query Examples' : 'Transact Examples'}
          </h4>
          <ul className={styles.examplesList}>
            {(mode === 'query' ? QUERY_EXAMPLES : TRANSACT_EXAMPLES).map((ex, i) => {
              const id = `${mode === 'query' ? 'q' : 't'}-${i}`;
              const isCopied = copiedId === id;
              return (
                <li key={id} className={styles.examplesItem}>
                  <span className={styles.examplesHeading}>{ex.heading}</span>
                  <div className={styles.examplesCodeRow}>
                    <code className={styles.examplesCode}>
                      {ex.code}{' '}
                      <span className={styles.examplesComment}>;; {ex.description}</span>
                    </code>
                    <button
                      type="button"
                      className={styles.examplesCopy}
                      data-copied={isCopied ? 'true' : undefined}
                      onClick={() => {
                        if (!navigator.clipboard) return;
                        void navigator.clipboard.writeText(ex.code).then(() => {
                          setCopiedId(id);
                          setStatusAnnouncement(`Copied ${ex.heading} example`);
                          if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
                          copyTimerRef.current = setTimeout(() => setCopiedId(null), 1500);
                        }).catch(() => {});
                      }}
                      title={isCopied ? 'Copied' : 'Copy'}
                      aria-label={isCopied ? `Copied ${ex.heading}` : `Copy ${ex.heading}`}
                    >
                      {isCopied ? (
                        <Check size={16} aria-hidden="true" />
                      ) : (
                        <Copy size={16} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <span className="sr-only" role="status" aria-live="polite">
        {statusAnnouncement}
      </span>

      <ImportKeyDialog
        isOpen={showImportKey}
        onClose={() => setShowImportKey(false)}
        accountPublicKey={accountDetails?.publicKey}
        returnFocusRef={accountInfoBtnRef}
        onImport={(hex) => {
          const kp = KeyPair.fromSeed(hex);
          setKeyPair(kp);
          setShowImportKey(false);
        }}
      />
    </div>
  );
}
