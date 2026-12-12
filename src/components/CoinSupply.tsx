"use client";

import { useEffect, useState } from "react";
import { TESTNET_PEER_URL } from "@/lib/networks";
import styles from "./CoinSupply.module.css";

const PEER_URL = TESTNET_PEER_URL;
const ONE_DECIMAL = new Intl.NumberFormat("en-GB", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

function formatCoins(coppers: number): string {
  const coins = coppers / 1_000_000_000;
  if (coins >= 1_000_000_000) return `${ONE_DECIMAL.format(coins / 1_000_000_000)} B`;
  if (coins >= 1_000_000) return `${ONE_DECIMAL.format(coins / 1_000_000)} M`;
  if (coins >= 1_000) return `${ONE_DECIMAL.format(coins / 1_000)} K`;
  return ONE_DECIMAL.format(coins);
}

export default function CoinSupply() {
  const [supply, setSupply] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${PEER_URL}/api/v1/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source: "(coin-supply)" }),
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data: { value?: unknown }) => {
        if (typeof data.value === "number") {
          setSupply(formatCoins(data.value));
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  return (
    <div className={styles.stat}>
      <span className={styles.value} aria-live="polite">
        {supply ?? "—"}
      </span>
      <span className={styles.label}>Coin Supply</span>
    </div>
  );
}
