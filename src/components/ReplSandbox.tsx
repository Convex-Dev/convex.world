'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Key, MoreVertical, Copy, RefreshCw, UserPlus, Info, Check } from 'lucide-react';
import CVMBalance from '@/components/CVMBalance';
import ImportKeyDialog from '@/components/ImportKeyDialog';
import NetworkSelector from '@/components/NetworkSelector';
import PublicKey from '@/components/PublicKey';
import { useConvex } from '@/contexts/ConvexContext';
import { useWalletOptional } from '@/contexts/WalletContext';
import { KeyPair } from '@convex-world/convex-ts';
import { type AccountInfo, type ConvexResponse } from '@/lib/convex-api';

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
  { heading: 'Create account', code: '(create-account 0x1d82380b9fd19ff699c96f286b1fa3badd86ba705a1b1e15cd654a678bfd2007)', description: 'create a new account with the given public key' },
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
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const accountInfoPopoverRef = useRef<HTMLDivElement>(null);
  const accountRequest = useRef(0);
  const { convex, setAddress, setKeyPair, address, keyPair, peerUrl } = useConvex();
  const wallet = useWalletOptional();

  const norm = (hex: string) => (hex || '').replace(/^0x/i, '').toLowerCase();
  const hasMatchingKey =
    accountDetails?.publicKey &&
    wallet?.publicKeys.some((pk) => norm(pk) === norm(accountDetails.publicKey!));

  const refreshAccount = useCallback(async () => {
    const addr = address ?? '';
    if (!addr || convex.getAddress() !== addr || convex.peerUrl !== peerUrl) return;
    const request = ++accountRequest.current;
    setAccountLoading(true);
    const info = await convex.getAccountInfo(addr);
    if (request !== accountRequest.current || convex.getAddress() !== addr || convex.peerUrl !== peerUrl) return;
    setAccountDetails(info);
    setAccountLoading(false);
  }, [address, convex, peerUrl]);

  // Invalidate both debounced and manual refreshes when the account/peer changes.
  useEffect(() => {
    const requests = accountRequest;
    setAccountDetails(null);
    setAccountLoading(!!address);
    setShowImportKey(false);
    setShowAccountInfo(false);
    const timer = setTimeout(() => { void refreshAccount(); }, 400);
    return () => {
      clearTimeout(timer);
      ++requests.current;
    };
  }, [address, peerUrl, refreshAccount]);

  const addHistory = useCallback((line: Omit<ReplLine, 'id'>) => {
    setHistory((prev) => [...prev, { ...line, id: prev.length }]);
  }, []);

  // Click outside to close account info popover
  useEffect(() => {
    if (!showAccountInfo) return;
    const onMouseDown = (e: MouseEvent) => {
      if (accountInfoPopoverRef.current?.contains(e.target as Node)) return;
      const btn = (e.target as HTMLElement)?.closest?.('button[data-account-info-toggle]');
      if (btn) return;
      setShowAccountInfo(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [showAccountInfo]);

  // Connect to network on mount and when peer is changed/selected. Ignore in-flight
  // connect() when the effect re-runs (e.g. user switches network before first resolves).
  useEffect(() => {
    let cancelled = false;
    setIsConnected(false);
    setLastNetworkError(null);
    const bracket = ` [${convex.getPeerHostname()}]`;

    const connect = async () => {
      const status = await convex.getNetworkStatus();
      if (cancelled) return;
      if (status) {
        setIsConnected(true);
        addHistory({ type: 'system', content: `;; Connected${bracket}` });
      } else {
        setIsConnected(false);
        addHistory({ type: 'error', content: `;; Could not connect to network — using offline mode${bracket}` });
      }
    };
    connect();
    return () => { cancelled = true; };
  }, [addHistory, convex, peerUrl]);
  
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [history]);

  // Close result-details popover when clicking outside
  useEffect(() => {
    if (openResultId == null) return;
    const onMouseDown = (e: MouseEvent) => {
      if ((e.target as HTMLElement)?.closest?.('[data-result-info]')) return;
      setOpenResultId(null);
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [openResultId]);

  const execute = useCallback(
    async (source: string, mode: 'query' | 'transact'): Promise<ConvexResponse> => {
      setIsExecuting(true);
      const resp = mode === 'transact' ? await convex.transact(source) : await convex.query(source);
      setIsExecuting(false);
      return resp;
    },
    [convex]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isExecuting) return;

    const trimmed = input.trim();
    const submittedPeer = peerUrl;
    addHistory({ type: 'input', content: trimmed });
    setCommandHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);
    setInput('');

    const resp = await execute(trimmed, mode);
    const content = contentFromConvexResponse(resp);
    const isError = !!(resp.errorCode);

    if (submittedPeer === convex.peerUrl && isError && (resp.errorCode === 'NETWORK' || resp.errorCode === 'PEER_ERROR')) {
      setLastNetworkError(content || resp.errorCode || 'Network error');
    } else if (submittedPeer === convex.peerUrl && !isError) {
      setLastNetworkError(null);
    }

    addHistory({ type: isError ? 'error' : 'output', content, result: resp });

    if (!isError) {
      const juice = typeof resp.info?.juice === 'number' ? resp.info.juice : Math.max(10, trimmed.length * 2);
      setTotalJuice((prev) => prev + juice);
      if (mode === 'transact') refreshAccount();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    // Only handle keys when the command input is the target (has focus)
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
    if (accountDetails?.address) {
      navigator.clipboard.writeText(`#${accountDetails.address}`);
      setShowAccountInfo(false);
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
    const createdPeer = peerUrl;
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
      if (convex.peerUrl !== createdPeer) {
        addHistory({ type: 'system', content: `;; Created account #${res.address} on ${createdPeer}; switch back to use it.` });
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
      addHistory({ type: 'error', content: `;; ${e instanceof Error ? e.message : 'Create account failed'}` });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="repl-sandbox">
      <div className="repl-header">
        <div className="repl-header-top">
          <div className="repl-title">
            <span>Convex REPL</span>
            {isExecuting && <span className="repl-executing">...</span>}
          </div>
          <div className="repl-stats">
            <span className="repl-status-wrap" title={lastNetworkError ? `Error: ${lastNetworkError}` : isConnected ? 'Connected' : 'Disconnected'}>
              <span className={`repl-indicator ${lastNetworkError ? 'repl-error' : isConnected ? 'repl-connected' : 'repl-disconnected'}`} role="img" aria-label={lastNetworkError ? 'Connection error' : isConnected ? 'Connected' : 'Disconnected'} />
              <NetworkSelector />
            </span>
            <span className="repl-juice">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
              </svg>
              {totalJuice.toLocaleString()}
            </span>
          </div>
        </div>
        <div className="repl-account-line">
          <div className="repl-address-field">
            <span className="repl-address-prefix">#</span>
            <input
              type="text"
              value={address ?? ''}
              onChange={(e) => setAddress(e.target.value.replace(/\D/g, '') || null)}
              placeholder="Address"
              className="repl-address-input"
              style={{ width: `${Math.min(22, Math.max(8, (address?.length ?? 0) + 1))}ch` }}
              autoComplete="off"
              spellCheck={false}
              aria-label="Address"
            />
          </div>
          <span className="repl-account-key" title="Public key">
            <PublicKey value={accountDetails?.publicKey} peerUrl={peerUrl} />
          </span>
          <span className="repl-account-balance" title="Account balance (CVM)">
            {accountDetails ? <><CVMBalance value={accountDetails.balance} /> CVM</> : <span className="repl-account-muted">—</span>}
          </span>
          
       
          {keyPair && (
            <button
              type="button"
              className="repl-account-connect repl-account-connect-active"
              onClick={() => setKeyPair(null)}
              title="Stop using your current key"
            >
              <Key size={14} />
              Disconnect
            </button>
          )}
          {!keyPair && accountDetails?.publicKey && (
            <button
              type="button"
              className="repl-account-connect"
              onClick={handleConnect}
              title={hasMatchingKey ? 'Use wallet key for Transact' : 'Import private key for Transact'}
            >
              <Key size={14} />
              Connect
            </button>
          )}
             {(!address || !keyPair) && (
            <button
              type="button"
              className="repl-account-create"
              onClick={handleCreateAccount}
              disabled={!wallet || isCreating}
              title="Create a new account (Test networks with faucet enabled only)"
            >
              <UserPlus size={14} />
              {isCreating ? 'Creating…' : 'Create account'}
            </button>
          )}
          <button
            type="button"
            className="repl-account-refresh"
            onClick={refreshAccount}
            disabled={!address || accountLoading}
            title="Refresh account details"
            aria-label="Refresh account details"
          >
            <RefreshCw size={16} aria-hidden />
          </button>
          <div className="repl-account-info-wrap" ref={accountInfoPopoverRef}>
            <button
              type="button"
              className="repl-account-info-btn"
              data-account-info-toggle
              onClick={() => setShowAccountInfo((v) => !v)}
              title="Account info & options"
              disabled={!accountDetails}
            >
              <MoreVertical size={16} />
            </button>
            {showAccountInfo && accountDetails && (
              <div className="repl-account-info-popover">
                <div className="repl-account-info-grid">
                  <span className="repl-account-info-label">Address</span>
                  <code className="repl-account-info-value">#{accountDetails.address}</code>
                  <span className="repl-account-info-label">Balance</span>
                  <span className="repl-account-info-value"><CVMBalance value={accountDetails.balance} /> CVM</span>
                  <span className="repl-account-info-label">Memory</span>
                  <span className="repl-account-info-value">{accountDetails.memorySize.toLocaleString()} bytes</span>
                  <span className="repl-account-info-label">Sequence</span>
                  <span className="repl-account-info-value">{accountDetails.sequence}</span>
                  <span className="repl-account-info-label">Type</span>
                  <span className="repl-account-info-value">{accountDetails.type}</span>
                  {accountDetails.publicKey && (
                    <>
                      <span className="repl-account-info-label">Key</span>
                      <code className="repl-account-info-value repl-account-info-key">{accountDetails.publicKey}</code>
                    </>
                  )}
                </div>
                <div className="repl-account-info-actions">
                  <button type="button" className="repl-account-info-copy" onClick={copyAddress}>
                    <Copy size={14} />
                    Copy address
                  </button>
                  {accountDetails.publicKey && !keyPair && (
                    <button
                      type="button"
                      className="repl-account-info-import"
                      onClick={() => { setShowImportKey(true); setShowAccountInfo(false); }}
                      title="Import private key for Transact"
                    >
                      <Key size={14} />
                      Import key
                    </button>
                  )}
                  <button type="button" className="repl-account-info-refresh" onClick={refreshAccount} disabled={accountLoading} title="Refresh account details">
                    <RefreshCw size={14} />
                    Refresh
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="repl-output-wrap">
        <button onClick={clearHistory} className="repl-clear" title="Clear session" aria-label="Clear session">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
          </svg>
        </button>
        <div className="repl-output" ref={outputRef}>
        {history.map((line) => (
          <div key={line.id} className={`repl-line repl-line-${line.type}`}>
            {line.type === 'input' && <span className="repl-prompt">λ&gt;</span>}
            {line.type === 'output' && (
              <span className="repl-prompt">=&gt;</span>
            )}
            {line.type === 'error' && <span className="repl-prompt">!!</span>}
            <span className="repl-content">{line.content}</span>
            {line.result && (
              <span className="repl-line-juice-wrap" data-result-info>
                {!line.result.errorCode && (
                  <span className="repl-line-juice">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                    </svg>
                    {(line.result.info?.juice ?? 0).toLocaleString()}
                    {typeof line.result?.latencyMs === 'number' && (
                      <span className="repl-line-latency"> · {line.result.latencyMs}ms</span>
                    )}
                  </span>
                )}
                <button
                  type="button"
                  className="repl-line-result-info-btn"
                  onClick={() => setOpenResultId((id) => (id === line.id ? null : line.id))}
                  title="Response details"
                  aria-label="Response details"
                  aria-expanded={openResultId === line.id}
                >
                  <Info size={12} aria-hidden />
                </button>
                {openResultId === line.id && (
                  <div className="repl-line-result-popover">
                    <pre>{JSON.stringify(line.result, null, 2)}</pre>
                  </div>
                )}
              </span>
            )}
          </div>
        ))}
        </div>
      </div>
      
      <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="repl-input-form">
        <span className="repl-input-prompt">λ&gt;</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={mode === 'query' ? 'Query (read-only)...' : 'Transact (requires account)...'}
          className="repl-input"
          autoComplete="off"
          spellCheck={false}
        />
        <div className="repl-mode-selector" role="group" aria-label="Execution mode">
          <button
            type="button"
            className={`repl-mode-btn ${mode === 'query' ? 'repl-mode-btn-active' : ''}`}
            onClick={() => setMode('query')}
            title="Run a read-only operation. Cannot modify state. Zero fees!"
          >
            Query
          </button>
          <button
            type="button"
            className={`repl-mode-btn ${mode === 'transact' ? 'repl-mode-btn-active' : ''}`}
            onClick={() => setMode('transact')}
            title="Execute a signed transaction. Requires an account with the correct private key. Transaction fees are charged"
          >
            Transact
          </button>
        </div>
        <button
          type="submit"
          className="repl-run-btn"
          disabled={!input.trim() || isExecuting}
          title="Run expression (Enter)"
        >
          Run
        </button>
      </form>
      


      <section className="repl-examples" aria-label="Examples">
        <div className="repl-examples-group">
          <h4 className="repl-examples-mode">{mode === 'query' ? 'Query Examples' : 'Transact Examples'}</h4>
          <ul className="repl-examples-list">
            {(mode === 'query' ? QUERY_EXAMPLES : TRANSACT_EXAMPLES).map((ex, i) => {
              const id = `${mode === 'query' ? 'q' : 't'}-${i}`;
              return (
                <li key={id} className="repl-examples-item">
                  <span className="repl-examples-heading">{ex.heading}</span>
                  <code className="repl-examples-code">
                    {ex.code} <span className="repl-examples-comment">;; {ex.description}</span>
                  </code>
                  <button
                    type="button"
                    className="repl-examples-copy"
                    onClick={() => {
                      void navigator.clipboard.writeText(ex.code);
                      setCopiedId(id);
                      setTimeout(() => setCopiedId(null), 1500);
                    }}
                    title="Copy"
                    aria-label={`Copy ${ex.heading}`}
                  >
                    {copiedId === id ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <ImportKeyDialog
        isOpen={showImportKey}
        onClose={() => setShowImportKey(false)}
        accountPublicKey={accountDetails?.publicKey}
        onImport={(hex) => {
          const kp = KeyPair.fromSeed(hex);
          setKeyPair(kp);
          setShowImportKey(false);
        }}
      />
    </div>
  );
}
