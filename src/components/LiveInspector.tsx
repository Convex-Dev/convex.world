'use client';

import { useState, useCallback, useEffect, useId, useRef } from 'react';
import { Search, ChevronDown, ChevronRight, Copy, Check } from 'lucide-react';
import { useConvex } from '@/contexts/ConvexContext';
import styles from './LiveInspector.module.css';

interface AccountData {
  address: string;
  cnsName: string | null;
  balance: number;
  memory: number;
  environment: string | null;
  error?: string;
}

export default function LiveInspector() {
  const { convex } = useConvex();
  const [searchQuery, setSearchQuery] = useState('');
  const [account, setAccount] = useState<AccountData | null>(null);
  const [isSourceExpanded, setIsSourceExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const envId = useId();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const lookupAccount = useCallback(async (input: string): Promise<AccountData | null> => {
    const trimmed = input.trim();

    let address: string;
    let cnsName: string | null = null;

    if (trimmed.startsWith('#') || trimmed.startsWith('0x') || /^\d+$/.test(trimmed)) {
      address = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
    } else {
      cnsName = trimmed;
      const cnsResult = await convex.query(`@${trimmed}`);
      if (cnsResult.errorCode || cnsResult.value === null || cnsResult.value === undefined) {
        return null;
      }
      address = String(cnsResult.value).replace('#', '');
    }

    // Batch balance and account lookup into one vector query to avoid a second round-trip.
    const combinedResult = await convex.query(`[(balance ${address}) (account ${address})]`);

    let balance = 0;
    let memory = 0;
    let environment: string | null = null;

    if (Array.isArray(combinedResult.value) && combinedResult.value.length >= 2) {
      const [balanceVal, accountInfo] = combinedResult.value;
      balance = typeof balanceVal === 'number' ? balanceVal : 0;

      if (accountInfo && typeof accountInfo === 'object') {
        const info = accountInfo as Record<string, unknown>;
        memory = typeof info.memory === 'number' ? info.memory : 0;
        if (info.environment) {
          environment = JSON.stringify(info.environment, null, 2);
        }
      }
    }

    return {
      address: String(address),
      cnsName,
      balance,
      memory,
      environment,
    };
  }, [convex]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || isSearching) return;

    setIsSearching(true);
    setSearchError(null);
    setAccount(null);

    try {
      const result = await lookupAccount(searchQuery);
      if (result) {
        setAccount(result);
        setIsSourceExpanded(false);
      } else {
        setSearchError('Account not found');
      }
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Lookup failed');
    } finally {
      setIsSearching(false);
    }
  };

  const copyAddress = () => {
    if (!account || !navigator.clipboard) return;
    void navigator.clipboard.writeText(account.address).then(() => {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  };

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
    return num.toLocaleString();
  };

  return (
    <div className={styles.inspector}>
      <div className={styles.header}>
        <h3 className={styles.heading}>State Inspector</h3>
        <span className={styles.badge}>Read-only</span>
      </div>

      <form onSubmit={handleSearch} className={styles.searchForm}>
        <div className={styles.searchInputWrap}>
          <Search size={16} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Address (e.g., 9, 12) or account number"
            className={styles.input}
            aria-label="Account address or CNS name"
          />
        </div>
        <button type="submit" className={styles.searchBtn} disabled={isSearching}>
          {isSearching ? 'Looking...' : 'Lookup'}
        </button>
      </form>

      {searchError && (
        <div className={styles.error} role="alert">
          <p>{searchError}</p>
        </div>
      )}

      {account && (
        <div className={styles.result}>
          <div className={styles.identity}>
            <div className={styles.addressRow}>
              <code className={styles.address}>#{account.address}</code>
              <button
                type="button"
                onClick={copyAddress}
                className={styles.copyBtn}
                data-copied={copied ? 'true' : undefined}
                title={copied ? 'Copied address' : 'Copy address'}
                aria-label={copied ? 'Address copied' : 'Copy address'}
              >
                {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              </button>
            </div>
            {account.cnsName && (
              <div className={styles.cns}>{account.cnsName}</div>
            )}
          </div>

          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Balance</span>
              <span className={styles.statValue}>{formatNumber(account.balance)}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Memory</span>
              <span className={styles.statValue}>{formatNumber(account.memory)} bytes</span>
            </div>
          </div>

          {account.environment && (
            <div className={styles.source}>
              <button
                type="button"
                onClick={() => setIsSourceExpanded(!isSourceExpanded)}
                className={styles.sourceToggle}
                aria-expanded={isSourceExpanded}
                aria-controls={envId}
              >
                {isSourceExpanded ? (
                  <ChevronDown size={16} className={styles.toggleIcon} aria-hidden="true" />
                ) : (
                  <ChevronRight size={16} className={styles.toggleIcon} aria-hidden="true" />
                )}
                <span className={styles.labelTrim}>Environment</span>
              </button>
              {isSourceExpanded && (
                <pre
                  id={envId}
                  className={styles.sourceCode}
                  tabIndex={0}
                  role="region"
                  aria-label="Account environment JSON"
                >
                  <code>{account.environment}</code>
                </pre>
              )}
            </div>
          )}
        </div>
      )}

      {!account && !searchError && (
        <div className={styles.empty}>
          <p>Enter an account address to inspect state</p>
          <div className={styles.examples}>
            <span>Try:</span>
            <button type="button" className={styles.exampleBtn} onClick={() => setSearchQuery('9')}>
              Account #9
            </button>
            <button type="button" className={styles.exampleBtn} onClick={() => setSearchQuery('12')}>
              Account #12
            </button>
          </div>
        </div>
      )}

      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'Address copied to clipboard' : ''}
      </span>
    </div>
  );
}
