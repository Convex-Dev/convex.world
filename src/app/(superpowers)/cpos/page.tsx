import SuperpowerPage from "@/components/SuperpowerPage";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import CtaSection from "@/components/CtaSection";
import CposHexAnimation from "@/components/CposHexAnimation";
import { getSuperpowerMetadata } from "@/data/superpowers";
import { advantages } from "@/data/cpos-advantages";
import { howItWorks } from "@/data/cpos-how-it-works";
import { getIcon } from "@/lib/icons";
import styles from "../superpowers.module.css";

export const metadata = getSuperpowerMetadata("/cpos");

export default function CPoS() {
  return (
    <SuperpowerPage href="/cpos" visual={<CposHexAnimation />}>
      <p>
        Every decentralised economy faces the same challenge: how do you prevent a digital coin from being spent twice? The first generation solved this with energy. The second with capital.
      </p>
      <p><strong>Convex solves it with mathematics</strong>.</p>
      <p>
        CPoS is not an incremental improvement - it&apos;s a revolutionary new system. Peers don&apos;t compete to produce blocks: they <em>converge</em>. Beliefs propagate, merge, and resolve through a CRDT structure that is provably guaranteed to reach agreement. No leaders, no chains, no wasted energy. Just convergence.
      </p>

      <Section>
        <SectionHeader number="001" title="How CPoS Works" subtitle="Consensus through convergence, not competition" />
        <div className={styles.stepsGrid}>
          {howItWorks.map((step) => {
            const Icon = getIcon(step.icon);
            return (
              <div key={step.title} className={styles.stepCard}>
                <div className={styles.stepHeading}>
                  <Icon size={20} strokeWidth={1.75} className={styles.stepIcon} aria-hidden="true" />
                  <h3>{step.title}</h3>
                </div>
                <p className={styles.stepText}>{step.text}</p>
              </div>
            );
          })}
        </div>
      </Section>

      <Section>
        <SectionHeader number="002" title="Beyond Blockchain" subtitle="A fundamentally different architecture" />
        <div className={styles.comparisonWrap}>
          <div className={styles.comparison}>
            <div className={styles.comparisonCol}>
              <h4>Traditional Blockchains</h4>
              <ul className={styles.comparisonList}>
                <li>Sequential block production by elected leaders</li>
                <li>Each block must reference the previous block hash</li>
                <li>Transactions broadcast to public mempool</li>
                <li>Vulnerable to front-running and MEV extraction</li>
                <li>Block time creates inherent latency floor</li>
                <li>Energy-intensive Proof of Work or complex leader election</li>
              </ul>
            </div>
            <div className={`${styles.comparisonCol} ${styles.comparisonConvex}`}>
              <h4>Convex CPoS</h4>
              <ul className={styles.comparisonList}>
                <li>Any peer proposes blocks concurrently, no leader needed</li>
                <li>Blocks are independent—no chain, no sequential dependency</li>
                <li>Transactions submitted to a trusted peer directly</li>
                <li>Front-running resistant by design</li>
                <li>Zero block delay, millisecond finality</li>
                <li>Lightweight CRDT convergence, negligible energy cost</li>
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader number="003" title="Advantages" subtitle="What CPoS delivers" />
        <div className={styles.twoColWrap}>
          <div className={styles.twoColGrid}>
            {advantages.map((a) => {
              const Icon = getIcon(a.icon);
              return (
                <article key={a.title} className={styles.featureCard}>
                  <Icon size={24} strokeWidth={1.75} className={styles.featureIcon} aria-hidden="true" />
                  <h4>{a.title}</h4>
                  <p>{a.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader number="004" title="Security Guarantees" subtitle="Proven stability under adversarial conditions" />
        <div className={styles.pillarsGrid}>
          <article className={styles.pillarCard}>
            <span className={styles.pillarIndex}>51%</span>
            <h3>Majority Stability</h3>
            <p>If more than 50% of peers adopt the same ordering and are mutually aware of each other&apos;s agreement, the ordering is provably stable—no matter what adversaries attempt.</p>
          </article>
          <article className={styles.pillarCard}>
            <span className={styles.pillarIndex}>67%</span>
            <h3>Byzantine Threshold</h3>
            <p>With at least 2/3 of peers aligned and fewer than 1/3 being adversarial, consensus is provably stable against irrelevant alternatives and colluding attackers.</p>
          </article>
          <article className={styles.pillarCard}>
            <span className={styles.pillarIndex}>75%</span>
            <h3>Adversary Resistance</h3>
            <p>With 75% alignment, consensus holds even against adversaries capable of temporarily isolating peers, censoring messages, or delaying activity of honest participants.</p>
          </article>
        </div>
      </Section>

      <Section>
        <SectionHeader number="005" title="Patented Technology" subtitle="Patented, and free to use on the Convex Network" />
        <div className={styles.patentGrid}>
          <div className={styles.patentStack}>
            <article className={styles.pillarCard}>
              <span className={styles.pillarIndex}>CN</span>
              <h3>Granted in China</h3>
              <p>Convergent Proof of Stake is patented in China.</p>
            </article>
            <article className={styles.pillarCard}>
              <span className={styles.pillarIndex}>US</span>
              <h3>Pending in the US</h3>
              <p>A US patent application for CPoS is pending.</p>
            </article>
          </div>
          <article className={styles.pillarCard}>
            <span className={styles.pillarIndex}>CPL</span>
            <h3>Free on the Convex Network</h3>
            <p>The Convex Public Licence (CPL), Convex&apos;s open-source licence, grants everyone who uses Convex software a royalty-free licence to the patent, so CPoS is free to use on the Convex Network. The CPL does not license CPoS for use outside Convex software.</p>
          </article>
        </div>
      </Section>

      <CtaSection
        heading="h2"
        title="Dive deeper"
        description="Explore the full Convex technology stack or start building on the network today."
        links={[
          { label: "Explore the Lattice", href: "/lattice" },
          { label: "Start Building", href: "/developers", variant: "secondary" },
        ]}
      />
    </SuperpowerPage>
  );
}
