import type { Metadata } from "next";
import Link from "next/link";
import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import Section from "@/components/Section";
import StructuredData from "@/lib/structured-data";
import { superpowers } from "@/data/superpowers";
import styles from "../superpowers.module.css";

export const metadata: Metadata = {
  title: "Superpowers — Convex",
  description:
    "The full set of Convex superpowers: lattice technology, convergent consensus, smart economy, decentralised identity, and more.",
};

const categories: Record<string, string> = {
  overview: "Overview",
  infrastructure: "Core Infrastructure",
  economy: "Smart Economy",
  platform: "Platform",
};

/**
 * Superpowers index: structured summary of all Convex superpowers.
 * Primarily for search engines and AI agents, not linked from main navigation.
 */
export default function SuperpowersIndex() {
  const grouped = Object.keys(categories).map((cat) => ({
    category: cat,
    label: categories[cat],
    items: superpowers.filter((sp) => sp.category === cat),
  }));

  return (
    <ContentPage>
      <Section>
        <article>
          <h1>Convex Superpowers</h1>
          <p className={styles.indexLead}>
            Convex combines a unique set of capabilities — superpowers — that together
            enable a new kind of decentralised platform for the agentic economy.
          </p>

          {grouped.map(({ category, label, items }) => (
            <section key={category} className={styles.indexGroup}>
              <h2 className={styles.indexGroupTitle}>{label}</h2>
              <div className={items.length === 1 ? `${styles.indexGrid} ${styles.indexGridSingle}` : styles.indexGrid}>
                {items.map((sp) => {
                  const isExternal = sp.external || sp.href.startsWith("http");
                  return isExternal ? (
                    <ExtLink
                      key={sp.href}
                      href={sp.href}
                      className={styles.indexCard}
                    >
                      <span className={styles.indexLabel}>{sp.title}</span>
                      <span className={styles.indexDesc}>{sp.desc}</span>
                    </ExtLink>
                  ) : (
                    <Link key={sp.href} href={sp.href} className={styles.indexCard}>
                      <span className={styles.indexLabel}>{sp.title}</span>
                      <span className={styles.indexDesc}>{sp.desc}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </article>
      </Section>
      <StructuredData type="WebPage" metadata={metadata} path="/superpowers/" />
    </ContentPage>
  );
}
