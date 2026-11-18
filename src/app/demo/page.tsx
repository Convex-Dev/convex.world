import { pageMetadata } from '@/lib/metadata';
import Link from "next/link";
import Card from "@/components/Card";
import Hex from "@/components/Hex";
import LiveInspector from "@/components/LiveInspector";
import ResourceGauges from "@/components/ResourceGauges";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { MAIN_CONTENT_ID } from "@/components/SkipLink";
import { ConvexProvider } from "@/contexts/ConvexContext";
import { WalletProvider } from "@/contexts/WalletContext";

export const metadata = pageMetadata('/demo', {
  title: "Component Demo",
  description: "Internal showcase of convex.world components.",
  robots: { index: false, follow: false },
});

export default function Demo() {
  return (
    <>
      <Navigation />
      <main id={MAIN_CONTENT_ID} className="page-content">
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div className="hero-section">
                <h1>Demo</h1>
                <p><Link href="/superpowers">Superpowers Index</Link></p>
              </div>

              <Card>
                <h2>Hex Component Example</h2>

                <Hex>
                  <span style={{ fontSize: '2rem' }}>★</span>
                </Hex>
              </Card>

              <WalletProvider persistKey="convex.world:wallet">
                <ConvexProvider>
                  <section className="inspector-section">
                    <div className="section-header">
                      <span className="section-number">{"// Observe"}</span>
                      <h2>Inspect Live State</h2>
                      <p>Direct instrumentation into the global consensus</p>
                    </div>
                    <div className="live-tools-grid">
                      <LiveInspector />
                      <ResourceGauges />
                    </div>
                  </section>
                </ConvexProvider>
              </WalletProvider>
            </div>
      </main>
      <Footer />
    </>
  );
}
