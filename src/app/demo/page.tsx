import Link from "next/link";
import Card from "@/components/Card";
import Hex from "@/components/Hex";
import LiveInspector from "@/components/LiveInspector";
import ResourceGauges from "@/components/ResourceGauges";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { MAIN_CONTENT_ID } from "@/components/SkipLink";
import { ConvexProvider } from "@/contexts/ConvexContext";
import { WalletProvider } from "@/contexts/WalletContext";
import styles from "./demo.module.css";

export const metadata = {
  title: "Component Demo",
  description: "Internal showcase of convex.world components.",
  robots: { index: false, follow: false },
};

export default function Demo() {
  return (
    <>
      <Navigation />
      <main id={MAIN_CONTENT_ID} className="page-content">
        <div className={styles.stack}>
          <div className={styles.hero}>
            <h1>Demo</h1>
            <p>
              <Link href="/superpowers">Superpowers Index</Link>
            </p>
          </div>

          <Card>
            <h2 className={styles.hexHeading}>Hex Component Example</h2>
            <Hex>
              <span className={styles.hexGlyph} aria-hidden="true">★</span>
            </Hex>
          </Card>

          <WalletProvider persistKey="convex.world:wallet">
            <ConvexProvider>
              <Section>
                <SectionHeader
                  number="Observe"
                  title="Inspect Live State"
                  subtitle="Direct instrumentation into the global consensus"
                />
                <div className={styles.liveGrid}>
                  <LiveInspector />
                  <ResourceGauges />
                </div>
              </Section>
            </ConvexProvider>
          </WalletProvider>
        </div>
      </main>
      <Footer />
    </>
  );
}
