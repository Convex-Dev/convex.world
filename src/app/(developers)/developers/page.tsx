import Link from "next/link";
import Image from "next/image";
import { BookOpen, Terminal, Boxes, Zap, Code2, Github, FileCode, Rocket } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import AnimatedTerminal from "@/components/AnimatedTerminal";
import ContentPage from "@/components/ContentPage";
import CtaSection from "@/components/CtaSection";
import SectionHeader from "@/components/SectionHeader";
import Section from "@/components/Section";
import CvmIcon from "@/components/icons/CvmIcon";
import LatticeDataIcon from "@/components/icons/LatticeDataIcon";
import StructuredData from "@/lib/structured-data";
import { heroTerminalSequences } from "@/data/developer-terminal-sequences";
import styles from "./developers.module.css";

export const metadata = {
  title: "Developers — Build on Convex",
  description: "Build decentralised economic systems on the Convex lattice. Convex Lisp smart contracts, CVM runtime, TypeScript and Java SDKs, REST API, and comprehensive documentation for web3 developers.",
  keywords: ["web3 development", "smart contract development", "decentralised app development", "dApp development", "TypeScript SDK", "Java SDK", "Python SDK", "REST API", "Convex Lisp", "developer tools", "lattice development", "web3 SDK"],
};

export default function Developer() {
  return (
    <ContentPage>
      <section className={styles.heroSplit}>
        <div className={styles.heroContent}>
          <span className={styles.heroTag}>Builder Interface</span>
          <h1 className={styles.heroTitle}>
            Build on the
            <br />
            <span className="hero-accent">Lattice</span>
          </h1>
          <p className={styles.heroLead}>
            Build economic systems where humans and autonomous agents participate under the same rules, the same costs, and the same finality.
          </p>
          <div className={`btn-group ${styles.heroActions}`}>
            <ExtLink href="https://docs.convex.world" className="btn btn-primary">
              <span>Read Documentation</span>
            </ExtLink>
            <ExtLink href="https://github.com/Convex-Dev" className="btn btn-secondary">
              <span>View Source</span>
            </ExtLink>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <AnimatedTerminal sequences={heroTerminalSequences} title="convex-lisp" />
        </div>
      </section>

      <Section className={styles.techSection}>
        <SectionHeader title="Core Technologies" subtitle="The foundational layers that power the Convex network" />
        <div className={styles.techGrid}>
          <article className={styles.techCard}>
            <div className={styles.cardHeader}>
              <div className={styles.cardIcon} aria-hidden="true">
                <CvmIcon />
              </div>
            </div>
            <h3>Convex Virtual Machine</h3>
            <p>A deterministic, high-performance decentralised runtime engine that manages trusted global state—suitable for smart contracts, digital assets, autonomous agents, and trust registries.</p>
            <ul className={styles.features}>
              <li>
                <Zap size={16} aria-hidden="true" className={styles.featureIcon} />
                <span className={styles.featureLabel}>Turing Complete execution</span>
              </li>
              <li>
                <Zap size={16} aria-hidden="true" className={styles.featureIcon} />
                <span className={styles.featureLabel}>Designed for 100,000+ TPS</span>
              </li>
              <li>
                <Zap size={16} aria-hidden="true" className={styles.featureIcon} />
                <span className={styles.featureLabel}>100% green consensus</span>
              </li>
              <li>
                <Zap size={16} aria-hidden="true" className={styles.featureIcon} />
                <span className={styles.featureLabel}>On-chain compiler</span>
              </li>
            </ul>
            <ExtLink href="https://docs.convex.world/docs/cad/virtual-machine" className={styles.cardLink}>
              Read More →
            </ExtLink>
          </article>

          <article className={styles.techCard}>
            <div className={styles.cardHeader}>
              <div className={styles.cardIcon}>
                <Image src="/brand/convex-mark-colour.svg" alt="Convex" width={21} height={24} />
              </div>
            </div>
            <h3>Convex Lisp</h3>
            <p>A modern Lisp dialect inspired by Clojure—powerful, expressive, and designed for composable economic systems that both humans and autonomous agents can understand.</p>
            <p>Express economic logic that executes deterministically on the CVM:</p>
            <div className={styles.inlineCode} tabIndex={0} role="region" aria-label="Convex Lisp example">
              <code>(if (trusted? addr) (fun/transfer token addr 1000))</code>
            </div>
            <p className={styles.highlight}>
              <strong>Offers resolve to settlements — a single expression can represent a complete economic transaction.</strong>
            </p>
            <ExtLink href="https://docs.convex.world/docs/cad/lisp" className={styles.cardLink}>
              Read More →
            </ExtLink>
          </article>

          <article className={styles.techCard}>
            <div className={styles.cardHeader}>
              <div className={styles.cardIcon} aria-hidden="true">
                <LatticeDataIcon />
              </div>
            </div>
            <h3>Lattice Data</h3>
            <p className={styles.tagline}>One global data structure. Billions of writers. Trillions of readers. Zero centralised infrastructure.</p>
            <p>Lattice technology gives every project a deterministic data fabric. Persist state, stream events, and share knowledge between services without custom databases or message queues.</p>
            <ExtLink href="https://docs.convex.world/docs/overview/lattice" className={styles.cardLink}>
              Read More →
            </ExtLink>
          </article>
        </div>
      </Section>

      <Section>
        <SectionHeader title="Getting Started" subtitle="Everything you need to start building on Convex" />
        <div className={styles.resourcesGrid}>
          <ExtLink href="https://docs.convex.world/docs/tutorial/quickstart" className={styles.resourceCard}>
            <div className={styles.resourceHeader}>
              <Rocket size={20} strokeWidth={1.5} aria-hidden="true" className={styles.resourceIcon} />
              <h3 className={styles.resourceTitle}>Quick Start</h3>
            </div>
            <p className={styles.resourceDesc}>Deploy and call a smart contract in the Sandbox — no install</p>
          </ExtLink>
          <ExtLink href="https://docs.convex.world/docs/intro" className={styles.resourceCard}>
            <div className={styles.resourceHeader}>
              <BookOpen size={20} strokeWidth={1.5} aria-hidden="true" className={styles.resourceIcon} />
              <h3 className={styles.resourceTitle}>Documentation</h3>
            </div>
            <p className={styles.resourceDesc}>Comprehensive guides and API references</p>
          </ExtLink>
          <ExtLink href="https://docs.convex.world/docs/tutorial/convex-lisp" className={styles.resourceCard}>
            <div className={styles.resourceHeader}>
              <Terminal size={20} strokeWidth={1.5} aria-hidden="true" className={styles.resourceIcon} />
              <h3 className={styles.resourceTitle}>Convex Lisp Tutorial</h3>
            </div>
            <p className={styles.resourceDesc}>Learn the language with hands-on examples</p>
          </ExtLink>
          <ExtLink href="https://github.com/Convex-Dev" className={styles.resourceCard}>
            <div className={styles.resourceHeader}>
              <Github size={20} strokeWidth={1.5} aria-hidden="true" className={styles.resourceIcon} />
              <h3 className={styles.resourceTitle}>GitHub</h3>
            </div>
            <p className={styles.resourceDesc}>Source code and examples</p>
          </ExtLink>
          <Link href="/sandbox" className={styles.resourceCard}>
            <div className={styles.resourceHeader}>
              <Code2 size={20} strokeWidth={1.5} aria-hidden="true" className={styles.resourceIcon} />
              <h3 className={styles.resourceTitle}>REPL Sandbox</h3>
            </div>
            <p className={styles.resourceDesc}>Try Convex Lisp in a live console on the testnet</p>
          </Link>
          <ExtLink href="https://docs.convex.world/docs/tutorial/client-sdks/typescript" className={styles.resourceCard}>
            <div className={styles.resourceHeader}>
              <Boxes size={20} strokeWidth={1.5} aria-hidden="true" className={styles.resourceIcon} />
              <h3 className={styles.resourceTitle}>TypeScript SDK</h3>
            </div>
            <p className={styles.resourceDesc}>Client library for JavaScript and TypeScript</p>
          </ExtLink>
          <ExtLink href="https://docs.convex.world/docs/tutorial/client-sdks/java" className={styles.resourceCard}>
            <div className={styles.resourceHeader}>
              <Boxes size={20} strokeWidth={1.5} aria-hidden="true" className={styles.resourceIcon} />
              <h3 className={styles.resourceTitle}>Java SDK</h3>
            </div>
            <p className={styles.resourceDesc}>Client library for Java/JVM applications</p>
          </ExtLink>
          <ExtLink href="https://docs.convex.world/docs/tutorial/client-sdks/python" className={styles.resourceCard}>
            <div className={styles.resourceHeader}>
              <Boxes size={20} strokeWidth={1.5} aria-hidden="true" className={styles.resourceIcon} />
              <h3 className={styles.resourceTitle}>Python SDK</h3>
            </div>
            <p className={styles.resourceDesc}>Client library for Python applications</p>
          </ExtLink>
          <ExtLink href="https://docs.convex.world/docs/cad/0000cads" className={styles.resourceCard}>
            <div className={styles.resourceHeader}>
              <FileCode size={20} strokeWidth={1.5} aria-hidden="true" className={styles.resourceIcon} />
              <h3 className={styles.resourceTitle}>CADs</h3>
            </div>
            <p className={styles.resourceDesc}>Convex Architecture Documents</p>
          </ExtLink>
        </div>
      </Section>

      <CtaSection
        heading="h2"
        title="Build Economic Systems"
        description="Convex is for people building economic systems where humans and autonomous agents must coexist safely. Costs and constraints are visible. State converges deterministically."
        links={[
          { label: "Read Documentation", href: "https://docs.convex.world", external: true },
          { label: "Join Community", href: "https://discord.com/invite/xfYGq4CT7v", external: true, variant: "secondary" },
        ]}
      />
      <StructuredData type="WebPage" metadata={metadata} path="/developers/" />
    </ContentPage>
  );
}
