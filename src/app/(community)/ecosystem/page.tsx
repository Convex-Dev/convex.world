import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Users, Building2, Globe2 } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import CtaSection from "@/components/CtaSection";
import SectionHeader from "@/components/SectionHeader";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import StructuredData from "@/lib/structured-data";
import { ecosystemItems } from "@/data/ecosystem-items";
import styles from "./ecosystem.module.css";

export const metadata = {
  title: "Ecosystem — Projects on Convex",
  description: "Organisations and projects building on the Convex decentralised lattice platform. Explore the growing ecosystem of dApps, tools, and services powered by Convex.",
  keywords: ["Convex ecosystem", "decentralised projects", "dApps", "web3 projects", "lattice ecosystem", "Convex partners"],
};

// Pale light-ink marks require a dark contrast surface in light mode only.
const LIGHT_MODE_DARK_BACKING_KEYS = new Set(["alphacards", "remelife"]);

export default function Ecosystem() {
  return (
    <ContentPage>
      <PageHero
        centered
        eyebrow="Building on Convex"
        title="Featured Projects"
      />

      <Section>
        <div className={styles.projectsWrap}>
          <div className={styles.projectsGrid}>
            {ecosystemItems.map((item) => {
              const logoWrapClass = LIGHT_MODE_DARK_BACKING_KEYS.has(item.key)
                ? `${styles.logoWrap} ${styles.logoLightContrast}`
                : styles.logoWrap;

              const body = (
                <>
                  <div className={styles.cardHeader}>
                    <div className={logoWrapClass}>
                      {item.image && (
                        <Image
                          src={item.image}
                          alt={item.title}
                          width={64}
                          height={64}
                          className={
                            item.imageDark
                              ? `${styles.logoImg} ${styles.logoLight}`
                              : styles.logoImg
                          }
                        />
                      )}
                      {item.imageDark && (
                        <Image
                          src={item.imageDark}
                          alt={item.title}
                          width={64}
                          height={64}
                          className={`${styles.logoImg} ${styles.logoDark}`}
                        />
                      )}
                    </div>
                    <div className={styles.cardHeading}>
                      <h3 className={styles.cardTitle}>{item.title}</h3>
                      <span className={styles.category}>{item.category}</span>
                    </div>
                  </div>
                  <p className={styles.cardDesc}>{item.description}</p>
                </>
              );

              if (!item.link) {
                return (
                  <div key={item.key} className={`surface-card ${styles.card}`}>
                    {body}
                    <div className={styles.cardActionStatic}>
                      <span>Website launching soon</span>
                    </div>
                  </div>
                );
              }

              return (
                <ExtLink
                  key={item.key}
                  href={item.link}
                  className={`surface-card surface-card-interactive ${styles.card} ${styles.cardInteractive}`}
                >
                  {body}
                  <div className={styles.cardAction}>
                    <span className={styles.actionLabel}>Visit project</span>
                    <ArrowUpRight size={16} strokeWidth={1.75} className={styles.actionIcon} aria-hidden="true" />
                  </div>
                </ExtLink>
              );
            })}
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader
          number="002"
          title="Join the Ecosystem"
          subtitle="Build with us and be part of the next generation of decentralised systems"
        />
        <div className={styles.joinGrid}>
          <div className={`surface-card ${styles.joinCard}`}>
            <Building2 size={24} strokeWidth={1.75} className={styles.joinIcon} aria-hidden="true" />
            <h4 className={styles.joinTitle}>For Enterprises</h4>
            <p className={styles.joinDesc}>Deploy production-ready solutions on Convex infrastructure.</p>
            <ExtLink href="https://docs.convex.world" className="btn btn-secondary">
              <span>Learn More</span>
            </ExtLink>
          </div>
          <div className={`surface-card ${styles.joinCard}`}>
            <Users size={24} strokeWidth={1.75} className={styles.joinIcon} aria-hidden="true" />
            <h4 className={styles.joinTitle}>For Developers</h4>
            <p className={styles.joinDesc}>Start building with our comprehensive SDK and documentation.</p>
            <Link href="/developers" className="btn btn-secondary">
              <span>Get Started</span>
            </Link>
          </div>
          <div className={`surface-card ${styles.joinCard}`}>
            <Globe2 size={24} strokeWidth={1.75} className={styles.joinIcon} aria-hidden="true" />
            <h4 className={styles.joinTitle}>For Communities</h4>
            <p className={styles.joinDesc}>Join our Discord and connect with builders worldwide.</p>
            <ExtLink href="https://discord.gg/xfYGq4CT7v" className="btn btn-secondary">
              <span>Join Discord</span>
            </ExtLink>
          </div>
        </div>
      </Section>

      <CtaSection
        title="Building on Convex?"
        description="If you're building on Convex and want to be featured here, reach out and we'll add you to the ecosystem."
        links={[
          { label: "Get in Touch", href: "https://discord.gg/xfYGq4CT7v", external: true },
        ]}
      />
      <StructuredData type="WebPage" metadata={metadata} path="/ecosystem/" />
    </ContentPage>
  );
}
