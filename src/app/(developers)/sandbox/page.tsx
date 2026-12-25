import { pageMetadata } from '@/lib/metadata';
import Link from "next/link";
import { Zap, Terminal, Database, MonitorSmartphone, ArrowUpRight } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import ReplSandbox from "@/components/ReplSandbox";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { MAIN_CONTENT_ID } from "@/components/SkipLink";
import StructuredData from "@/lib/structured-data";
import Section from "@/components/Section";
import { ConvexProvider } from "@/contexts/ConvexContext";
import { WalletProvider } from "@/contexts/WalletContext";

export const metadata = pageMetadata('/sandbox', {
  title: "REPL Sandbox",
  description:
    "Experiment with Convex Lisp in a live environment. Execute expressions, define functions, query state, and observe results in real-time.",
});

export default function SandboxPage() {
  return (
    <>
      <Navigation />
      <main id={MAIN_CONTENT_ID} className="page-content">
        <WalletProvider persistKey="convex.world:wallet">
          <ConvexProvider>
            <div className="lattice-bg" aria-hidden="true" />

            <Section>
              <h1 className="sr-only">Convex Lisp Sandbox</h1>
              <span className="section-number" style={{ marginBottom: 'var(--space-4)' }}>{"// Sandbox"}</span>

              <div className="dev-sandbox-container">
                <ReplSandbox />
                <div className="dev-sandbox-sidebar">
                  <div className="dev-sandbox-info">
                    <h2>Interactive Console</h2>
                    <p>
                      This sandbox connects to the Convex testnet. Execute Lisp expressions,
                      define functions, query state, and observe Juice costs in real-time.
                    </p>
                    <ul className="dev-sandbox-features">
                      <li>
                        <Zap size={14} />
                        <span>Real-time Juice cost estimation</span>
                      </li>
                      <li>
                        <Terminal size={14} />
                        <span>Full Convex Lisp syntax support</span>
                      </li>
                      <li>
                        <Database size={14} />
                        <span>Query global state directly</span>
                      </li>
                    </ul>
                    <p style={{ marginTop: "var(--space-6)", fontSize: "var(--text-sm)", color: "var(--color-text-tertiary)" }}>
                      <Link href="/developers" className="text-accent" style={{ textDecoration: "underline" }}>
                        ← Back to Developers
                      </Link>
                    </p>
                  </div>
                  <ExtLink
                    href="https://docs.convex.world/docs/products/convex-desktop"
                    className="sandbox-desktop-cta"
                  >
                    <MonitorSmartphone size={20} strokeWidth={1.5} className="sandbox-desktop-cta-icon" />
                    <span className="sandbox-desktop-cta-content">
                      <span className="sandbox-desktop-cta-label">Convex Desktop</span>
                      <span className="sandbox-desktop-cta-desc">Full desktop client for power users</span>
                    </span>
                    <ArrowUpRight size={14} className="sandbox-desktop-cta-arrow" />
                  </ExtLink>
                </div>
              </div>
            </Section>

            <div className="geo-line" aria-hidden="true" />
          </ConvexProvider>
        </WalletProvider>
      </main>
      <Footer />
      <StructuredData type="WebApplication" metadata={metadata} path="/sandbox/" />
    </>
  );
}
