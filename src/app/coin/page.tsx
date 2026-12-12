import { ArrowUpRight, Check, Shield, Coins, TrendingUp, Zap } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import ConvexLogoAnimated from "@/components/ConvexLogoAnimated";
import ReleaseCurveChart from "@/components/ReleaseCurveChart";
import CoinSupply from "@/components/CoinSupply";
import StructuredData from "@/lib/structured-data";
import { getSuperpowerMetadata } from "@/data/superpowers";
import styles from "./coin.module.css";

export const metadata = getSuperpowerMetadata("/coin");

export default function Coin() {
  return (
    <ContentPage>
      <section className={styles.coinHero}>
        <ConvexLogoAnimated />
        <div className={styles.heroInner}>
          <span className={styles.ticker}>CVM</span>
          <h1 className={styles.heroTitle}>Convex Coin</h1>
          <p className={styles.tagline}>
            The native utility token for the world&apos;s most powerful decentralised engine
          </p>
          <div className={styles.heroStats}>
            <CoinSupply />
            <div className={styles.heroStat}>
              <span className={styles.heroStatValue}>
                10<sup>9</sup>
              </span>
              <span className={styles.heroStatLabel}>Coppers per Coin</span>
            </div>
            <div className={styles.heroStat}>
              <span className={styles.heroStatValue}>0</span>
              <span className={styles.heroStatLabel}>Read Fees</span>
            </div>
          </div>
          <div className={`btn-group ${styles.heroActions}`}>
            <ExtLink href="https://www.paisley.io/buy-convex" className="btn btn-primary">
              <span>Buy CVM</span>
            </ExtLink>
          </div>
        </div>
      </section>

      <Section className={styles.valueSection}>
        <div className={styles.valueGrid}>
          <div className={styles.valueCard}>
            <Zap size={24} strokeWidth={1.75} className={styles.valueIcon} aria-hidden="true" />
            <h3>Transaction Fuel</h3>
            <p>A small CVM fee applies to state-changing transactions: safeguarding the network while ensuring equitable access.</p>
          </div>
          <div className={styles.valueCard}>
            <Shield size={24} strokeWidth={1.75} className={styles.valueIcon} aria-hidden="true" />
            <h3>Stake &amp; Secure</h3>
            <p>Stake CVM on trusted peers through Convergent Proof-of-Stake. Peers earn a share of transaction fees while strengthening network security.</p>
          </div>
          <div className={styles.valueCard}>
            <Coins size={24} strokeWidth={1.75} className={styles.valueIcon} aria-hidden="true" />
            <h3>Digital Currency</h3>
            <p>Use CVM as a convenient, self-sovereign digital currency for value exchange across the ecosystem.</p>
          </div>
          <div className={styles.valueCard}>
            <TrendingUp size={24} strokeWidth={1.75} className={styles.valueIcon} aria-hidden="true" />
            <h3>Earn Awards</h3>
            <p>Contributors to the network and ecosystem may be awarded with CVM for their contributions!</p>
          </div>
        </div>
      </Section>

      <Section>
        <div className={styles.freeBanner}>
          <h2 className={styles.freeTitle}>
            Most Interactions Are <span className={styles.freeAccent}>Free</span>
          </h2>
          <div className={styles.freeItems}>
            <div className={styles.freeItem}>
              <Check size={20} strokeWidth={2} className={styles.freeCheck} aria-hidden="true" />
              <div>
                <strong>Agentic Tools</strong>
                <p>Use agentic tools via MCP</p>
              </div>
            </div>
            <div className={styles.freeItem}>
              <Check size={20} strokeWidth={2} className={styles.freeCheck} aria-hidden="true" />
              <div>
                <strong>Unlimited Reads</strong>
                <p>Query the global state at no cost</p>
              </div>
            </div>
            <div className={styles.freeItem}>
              <Check size={20} strokeWidth={2} className={styles.freeCheck} aria-hidden="true" />
              <div>
                <strong>Off-chain Flexibility</strong>
                <p>Lattice Technology for everyone</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader
          number="001"
          title="Tokenomics"
          subtitle="Fair distribution governed by the non-profit Convex Foundation"
        />
        <div className={styles.allocationWrap}>
          <div className={styles.allocation}>
            <div className={styles.allocationVisual}>
              <div className={styles.allocationRing}>
                <svg viewBox="0 0 100 100" role="img" aria-label="Tokenomics allocation: 25% Ecosystem Awards, 75% Public Release Curve">
                  <circle cx="50" cy="50" r="45" className={styles.ringBg} />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    className={styles.ring25}
                    strokeLinecap="butt"
                    strokeDasharray="67.69 215.05"
                    strokeDashoffset="-1.5"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    className={styles.ring75}
                    strokeLinecap="butt"
                    strokeDasharray="209.06 73.68"
                    strokeDashoffset="-72.19"
                  />
                </svg>
                <div className={styles.allocationCenter}>
                  <span className={styles.allocationCenterValue}>100%</span>
                  <span className={styles.allocationCenterLabel}>To Contributors</span>
                </div>
              </div>
            </div>
            <div className={styles.allocationDetails}>
              <div className={styles.allocationCard}>
                <span className={styles.percentConsensus}>25%</span>
                <h4>Ecosystem Awards</h4>
                <p>Awards to accelerate development, innovation and community building.</p>
              </div>
              <div className={styles.allocationCard}>
                <span className={styles.percentPrimary}>75%</span>
                <h4>Public Release Curve</h4>
                <p>Fair, transparent release curve giving lower prices to early adopters.</p>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.tokenomicsAction}>
          <ExtLink href="https://docs.convex.world/docs/cad/tokenomics" className="btn btn-secondary">
            <span>Read more: CAD020 Tokenomics</span>
            <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </ExtLink>
        </div>
      </Section>

      <Section>
        <SectionHeader
          number="002"
          title="Release Curve"
          subtitle="Dynamic pricing that grows with adoption"
        />
        <div className={styles.curveWrap}>
          <div className={styles.curveGrid}>
            <div>
              <div className={styles.formulaBox}>
                <code className={styles.formulaCode}>price = c × x / (1 - x)</code>
                <div className={styles.formulaLegend}>
                  <span><strong>c</strong> = $100 base price</span>
                  <span><strong>x</strong> = proportion already sold</span>
                </div>
              </div>
              <p className={styles.formulaCopy}>
                The supply of CVM converges towards a theoretical hard cap of 1,000,000,000 CVM. The rate of convergence is determined by the economics of the release curve.
              </p>
            </div>
            <div className={styles.curveChart}>
              <ReleaseCurveChart />
            </div>
          </div>
        </div>
      </Section>

      <section className={styles.cta}>
        <h3>Ready to participate?</h3>
        <p>Join the Convex ecosystem and be part of the future of decentralised systems.</p>
        <div className="btn-group">
          <ExtLink href="https://www.paisley.io/buy-convex" className="btn btn-primary">
            <span>Buy CVM</span>
          </ExtLink>
          <ExtLink href="https://discord.com/invite/xfYGq4CT7v" className="btn btn-secondary">
            <span>Join Community</span>
          </ExtLink>
        </div>
        <div className={styles.ctaLinks}>
          <ExtLink href="https://docs.convex.world/docs/cad/tokenomics" className={styles.ctaLink}>
            <span className={styles.linkLabel}>CAD020 Tokenomics</span>
            <ArrowUpRight size={16} strokeWidth={1.75} className={styles.linkIcon} aria-hidden="true" />
          </ExtLink>
          <ExtLink href="https://docs.convex.world/docs/overview/convex-whitepaper" className={styles.ctaLink}>
            <span className={styles.linkLabel}>Whitepaper</span>
            <ArrowUpRight size={16} strokeWidth={1.75} className={styles.linkIcon} aria-hidden="true" />
          </ExtLink>
        </div>
      </section>
      <StructuredData type="WebPage" metadata={metadata} path="/coin/" />
    </ContentPage>
  );
}
