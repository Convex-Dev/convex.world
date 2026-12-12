import Link from "next/link";
import { Zap, Terminal, Database, MonitorSmartphone, ArrowUpRight } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import ReplSandbox from "@/components/ReplSandbox";
import LatticeBackground from "@/components/LatticeBackground";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { MAIN_CONTENT_ID } from "@/components/SkipLink";
import StructuredData from "@/lib/structured-data";
import Section from "@/components/Section";
import { ConvexProvider } from "@/contexts/ConvexContext";
import { WalletProvider } from "@/contexts/WalletContext";
import styles from "./sandbox.module.css";

export const metadata = {
  title: "REPL Sandbox",
  description:
    "Experiment with Convex Lisp in a live environment. Execute expressions, define functions, query state, and observe results in real-time.",
};

export default function SandboxPage() {
  return (
    <>
      <LatticeBackground />
      <Navigation />
      <main id={MAIN_CONTENT_ID} className="page-content">
        <WalletProvider persistKey="convex.world:wallet">
          <ConvexProvider>
            <Section className={styles.section}>
              <span className={styles.tag}>Sandbox</span>

              <div className={styles.layout}>
                <div className={styles.replCol}>
                  <ReplSandbox />
                </div>
                <aside className={styles.sidebar}>
                  <div className={styles.infoPanel}>
                    <h1 className={styles.infoTitle}>Interactive Console</h1>
                    <p className={styles.infoBody}>
                      This sandbox connects to the Convex testnet. Execute Lisp expressions,
                      define functions, query state, and observe Juice costs in real-time.
                    </p>
                    <ul className={styles.features}>
                      <li>
                        <Zap size={16} aria-hidden="true" className={styles.featureIcon} />
                        <span className={styles.featureLabel}>Real-time Juice cost estimation</span>
                      </li>
                      <li>
                        <Terminal size={16} aria-hidden="true" className={styles.featureIcon} />
                        <span className={styles.featureLabel}>Full Convex Lisp syntax support</span>
                      </li>
                      <li>
                        <Database size={16} aria-hidden="true" className={styles.featureIcon} />
                        <span className={styles.featureLabel}>Query global state directly</span>
                      </li>
                    </ul>
                    <p className={styles.backLinkWrap}>
                      <Link href="/developers" className={styles.backLink}>
                        ← Back to Developers
                      </Link>
                    </p>
                  </div>
                  <ExtLink
                    href="https://docs.convex.world/docs/products/convex-desktop"
                    className={styles.desktopCta}
                  >
                    <MonitorSmartphone size={20} strokeWidth={1.5} aria-hidden="true" className={styles.desktopCtaIcon} />
                    <span className={styles.desktopCtaContent}>
                      <span className={styles.desktopCtaLabel}>Convex Desktop</span>
                      <span className={styles.desktopCtaDesc}>Full desktop client for power users</span>
                    </span>
                    <ArrowUpRight size={16} aria-hidden="true" className={styles.desktopCtaArrow} />
                  </ExtLink>
                </aside>
              </div>
            </Section>
          </ConvexProvider>
        </WalletProvider>
      </main>
      <Footer />
      <StructuredData type="WebApplication" metadata={metadata} path="/sandbox/" />
    </>
  );
}
