import Link from "next/link";
import { ArrowRight, Cpu, Globe2, Zap } from "lucide-react";
import SuperpowerPage from "@/components/SuperpowerPage";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import CtaSection from "@/components/CtaSection";
import VisionNetworkAnimation from "@/components/VisionNetworkAnimation";
import { getSuperpowerMetadata } from "@/data/superpowers";
import { principles } from "@/data/vision-principles";
import { getIcon } from "@/lib/icons";
import styles from "../superpowers.module.css";

export const metadata = getSuperpowerMetadata("/vision");

export default function Vision() {
  return (
    <SuperpowerPage href="/vision" visual={<VisionNetworkAnimation />}>
      <Section>
        <SectionHeader title="Why Convex Exists" subtitle="Three convictions that drive everything we build" />
        <div className={styles.pillarsGrid}>
          <article className={styles.pillarCard}>
            <h3>Decentralised Economies</h3>
            <p>We want open, inclusive, decentralised economies at global scale—free from centralised control and gatekeepers. This can only occur with true self-sovereign control of data and assets, backed by a powerful open protocol.</p>
          </article>
          <article className={styles.pillarCard}>
            <h3>Mass Adoption</h3>
            <p>Getting the whole world to use decentralised applications requires realtime, interactive performance, low transaction costs, and simple operation. Blockchains cannot deliver this; Convex offers a fundamentally more compelling path.</p>
          </article>
          <article className={styles.pillarCard}>
            <h3>Free from Vested Interests</h3>
            <p>Convex is developed on open-source principles. We are an independent non-profit foundation. 100% of Convex Coins are issued to those who bring value to the ecosystem.</p>
          </article>
        </div>
      </Section>

      <Section>
        <SectionHeader title="Principles" subtitle="The manifesto that guides every decision" />
        <div className={styles.twoColWrap}>
          <div className={styles.twoColGrid}>
            {principles.map((p) => {
              const Icon = getIcon(p.icon);
              return (
                <article key={p.title} className={styles.featureCard}>
                  <Icon size={24} strokeWidth={1.75} className={styles.featureIcon} aria-hidden="true" />
                  <h4>{p.title}</h4>
                  <p>{p.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader title="The Full Stack" subtitle="A unified architecture, not a patchwork of protocols" />
        <div className={styles.stack}>
          <div className={styles.stackLayer}>
            <div className={styles.stackLabel}>
              <Cpu size={18} strokeWidth={1.75} aria-hidden="true" />
              <span className={styles.stackLabelText}>Consensus</span>
            </div>
            <h4>Convergent Proof of Stake</h4>
            <p>A leaderless, Byzantine fault-tolerant consensus algorithm that achieves finality in milliseconds. No chains, no blocks to mine, no energy waste. The network converges to truth through elegant mathematics.</p>
            <Link href="/cpos" className={styles.inlineAction}>
              <span className={styles.actionLabel}>Explore CPoS</span>
              <ArrowRight size={16} strokeWidth={1.75} className={styles.actionIcon} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.stackLayer}>
            <div className={styles.stackLabel}>
              <Globe2 size={18} strokeWidth={1.75} aria-hidden="true" />
              <span className={styles.stackLabelText}>Data</span>
            </div>
            <h4>The Lattice</h4>
            <p>A boundless, self-healing cloud of decentralised data and computing power. Content-addressable, cryptographically verified, infinitely scalable. The global data fabric that makes everything else possible.</p>
            <Link href="/lattice" className={styles.inlineAction}>
              <span className={styles.actionLabel}>Explore Lattice</span>
              <ArrowRight size={16} strokeWidth={1.75} className={styles.actionIcon} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.stackLayer}>
            <div className={styles.stackLabel}>
              <Zap size={18} strokeWidth={1.75} aria-hidden="true" />
              <span className={styles.stackLabelText}>Execution</span>
            </div>
            <h4>Convex Virtual Machine</h4>
            <p>A deterministic runtime built on the lambda calculus. Turing-complete smart contracts, on-chain compilation, and the full power of functional programming—designed for both humans and autonomous agents.</p>
            <Link href="/vm" className={styles.inlineAction}>
              <span className={styles.actionLabel}>Explore the CVM</span>
              <ArrowRight size={16} strokeWidth={1.75} className={styles.actionIcon} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader title="Our Story" subtitle="From first principles to a living network" />
        <div className={styles.story}>
          <p>
            Convex was created by Mike Anderson, a technology veteran who started coding at age eight and represented the UK in the International Olympiad in Informatics. During a decade at McKinsey &amp; Company, he witnessed the inefficiencies of centralised organisations and knew there had to be a better way to organise our economies.
          </p>
          <p>
            While working as founding CTO at Ocean Protocol, he saw the promise of decentralised systems but also the need for a fundamentally better base layer. This led to a programme of deep research, tackling multiple design challenges to make Convex possible—from inventing Convergent Proof of Stake, to developing Lattice technology, to building a new kind of virtual machine based on the lambda calculus.
          </p>
          <p>
            The Convex Foundation was established in 2020. After years of brutal testing across global testnet deployments—including validation through the EU Next Generation Internet initiative—Convex proved its global scale and stunning energy efficiency. In December 2024 it launched Protonet: the first live Convex network with real assets.
          </p>
        </div>
      </Section>

      <CtaSection
        heading="h2"
        title="Join the movement"
        description="Convex is open-source, governed by a non-profit, and built for public benefit. The future of decentralised economies is being written now."
        links={[
          { label: "Join the Community", href: "/community" },
          { label: "Start Building", href: "/developers", variant: "secondary" },
        ]}
      />
    </SuperpowerPage>
  );
}
