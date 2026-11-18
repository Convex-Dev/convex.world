'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, ChevronRight, Copy, Check } from 'lucide-react';
import { useConvex } from '@/contexts/ConvexContext';

import { inspectAccount, type InspectedAccount } from '@/lib/inspect-account';
import CVMBalance from './CVMBalance';

export default function LiveInspector() {
  const { convex, peerUrl } = useConvex();
  const [searchQuery, setSearchQuery] = useState('');
  const [account, setAccount] = useState<InspectedAccount | null>(null);
  const [isSourceExpanded, setIsSourceExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const requestId = useRef(0);
  useEffect(() => {
    const requests = requestId;
    setAccount(null);
    setSearchError(null);
    setIsSearching(false);
    setCopied(false);
    return () => { ++requests.current; };
  }, [peerUrl]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || isSearching) return;
    
    const request = ++requestId.current;
    const current = () => request === requestId.current && convex.peerUrl === peerUrl;
    setCopied(false);
    setIsSearching(true);
    setSearchError(null);
    setAccount(null);
    
    try {
      const result = await inspectAccount(convex, searchQuery);
      if (!current()) return;
      if (result) {
        setAccount(result);
        setIsSourceExpanded(false);
      } else {
        setSearchError('Account not found');
      }
    } catch (err) {
      if (current()) setSearchError(err instanceof Error ? err.message : 'Lookup failed');
    } finally {
      if (current()) setIsSearching(false);
    }
  };

  const copyAddress = async () => {
    if (account) {
      try {
        await navigator.clipboard.writeText(`#${account.address}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        setCopied(false);
      }
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
    return num.toLocaleString();
  };

  return (
    <div className="live-inspector">
      <div className="inspector-header">
        <h3>State Inspector</h3>
        <span className="inspector-badge">Read-only</span>
      </div>

      <form onSubmit={handleSearch} className="inspector-search">
        <Search size={16} className="inspector-search-icon" />
        <input
          type="text"
          aria-label="Account address or CNS name"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Account number or CNS name"
          className="inspector-input"
        />
        <button type="submit" className="inspector-search-btn" disabled={isSearching}>
          {isSearching ? 'Looking...' : 'Lookup'}
        </button>
      </form>

      {searchError && (
        <div className="inspector-error" role="alert">
          <p>{searchError}</p>
        </div>
      )}

      {account && (
        <div className="inspector-result">
          <div className="inspector-identity">
            <div className="inspector-address-row">
              <code className="inspector-address">#{account.address}</code>
              <button onClick={copyAddress} className="inspector-copy" title="Copy address" aria-label="Copy account address">
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
            {account.cnsName && (
              <div className="inspector-cns">{account.cnsName}</div>
            )}
          </div>

          <div className="inspector-stats">
            <div className="inspector-stat">
              <span className="inspector-stat-label">Balance</span>
              <span className="inspector-stat-value"><CVMBalance value={account.balance} /> CVM</span>
            </div>
            <div className="inspector-stat">
              <span className="inspector-stat-label">Memory allowance</span>
              <span className="inspector-stat-value">{account.memoryAllowance === null ? '—' : `${formatNumber(account.memoryAllowance)} bytes`}</span>
            </div>
          </div>

          {account.environment && (
            <div className="inspector-source">
              <button 
                onClick={() => setIsSourceExpanded(!isSourceExpanded)}
                className="inspector-source-toggle"
                aria-expanded={isSourceExpanded}
              >
                {isSourceExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <span>Environment</span>
              </button>
              {isSourceExpanded && (
                <pre className="inspector-source-code">
                  <code>{account.environment}</code>
                </pre>
              )}
            </div>
          )}
        </div>
      )}

      {!account && !searchError && (
        <div className="inspector-empty">
          <p>Enter an account address to inspect state</p>
          <div className="inspector-examples">
            <span>Try:</span>
            <button onClick={() => setSearchQuery('9')}>Account #9</button>
            <button onClick={() => setSearchQuery('12')}>Account #12</button>
          </div>
        </div>
      )}
    </div>
  );
}
