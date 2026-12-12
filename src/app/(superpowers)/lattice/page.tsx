import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SuperpowerPage from "@/components/SuperpowerPage";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import CtaSection from "@/components/CtaSection";
import LatticeDotsGrid from "@/components/LatticeDotsGrid";
import { getSuperpowerMetadata } from "@/data/superpowers";
import { foundationBlocks } from "@/data/lattice-foundation";
import { regions } from "@/data/lattice-regions";
import { innovations } from "@/data/lattice-innovations";
import { getIcon } from "@/lib/icons";
import styles from "../superpowers.module.css";

export const metadata = getSuperpowerMetadata("/lattice");

export default function Lattice() {
  return (
    <SuperpowerPage href="/lattice" visual={<LatticeDotsGrid />}>
      <Section>
        <SectionHeader number="001" title="Algebraic Foundation" subtitle="Mathematics as infrastructure" />
        <div className={styles.twoColWrap}>
          <div className={styles.twoColGrid}>
            {foundationBlocks.map((b) => {
              const Icon = getIcon(b.icon);
              return (
                <div key={b.title} className={styles.featureCard}>
                  <Icon size={24} strokeWidth={1.75} className={styles.featureIcon} aria-hidden="true" />
                  <h3>{b.title}</h3>
                  <p>{b.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader number="002" title="Regions of the Lattice" subtitle="A flexible framework of specialised sub-lattices" />
        <div className={styles.stepsList}>
          {regions.map((r) => {
            const Icon = getIcon(r.icon);
            return (
              <article key={r.title} className={styles.stepCard}>
                <div className={styles.stepHeading}>
                  <Icon size={20} strokeWidth={1.75} className={styles.stepIcon} aria-hidden="true" />
                  <h4>{r.title}</h4>
                </div>
                <p className={styles.stepText}>{r.text}</p>
                <Link
                  href={r.link}
                  className={styles.inlineAction}
                  target={r.external ? "_blank" : undefined}
                  rel={r.external ? "noopener noreferrer" : undefined}
                >
                  <span className={styles.actionLabel}>{r.linkLabel}</span>
                  <ArrowRight size={16} strokeWidth={1.75} className={styles.actionIcon} aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </Section>

      <Section>
        <SectionHeader number="003" title="Engineering for Scale" subtitle="How we build a global data structure of unlimited size" />
        <div className={styles.cardsGrid}>
          {innovations.map((i) => (
            <article key={i.title} className={styles.compactCard}>
              <h4>{i.title}</h4>
              <p>{i.text}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeader number="004" title="Key Properties" subtitle="What makes the Lattice unique" />
        <div className={styles.pillarsGrid}>
          <article className={styles.pillarCard}>
            <span className={styles.pillarIndex}>∞</span>
            <h3>Unlimited Scale</h3>
            <p>Selective attention means nodes only handle what they need. The lattice grows without bound while each participant scales resources independently. No shards, no cross-chain complexity.</p>
          </article>
          <article className={styles.pillarCard}>
            <span className={styles.pillarIndex}>100%</span>
            <h3>Peer-to-Peer</h3>
            <p>No centralised services. No single source of truth for off-chain data. Users have full control over data storage and sharing. Code is also data—programs and AI models can be stored and executed on the lattice alone.</p>
          </article>
          <article className={styles.pillarCard}>
            <span className={styles.pillarIndex}>0</span>
            <h3>Zero Coordination</h3>
            <p>The CRDT design guarantees eventual consistency without complex coordination protocols. Simple, occasional gossip between nodes suffices. The lattice self-heals and self-replicates across the network.</p>
          </article>
        </div>
      </Section>

      <CtaSection
        heading="h2"
        title="Explore the Lattice"
        description="Experiment with lattice technology on the live testnet or explore the consensus layer that powers it."
        links={[
          { label: "Explore CPoS", href: "/cpos" },
          { label: "Try the Sandbox", href: "/sandbox", variant: "secondary" },
        ]}
      />
    </SuperpowerPage>
  );
}
