import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import SectionHeader from "@/components/SectionHeader";
import CtaSection from "@/components/CtaSection";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import StructuredData from "@/lib/structured-data";
import { tools } from "@/data/tools";
import { getIcon } from "@/lib/icons";
import styles from "./tools.module.css";

export const metadata = {
  title: "Tools",
  description: "Explore, build, test, and deploy on Convex. CLI tools, SDKs, REPL sandbox, and developer resources.",
};

export default function Tools() {
  return (
    <ContentPage>
      <PageHero eyebrow="Network Resources" title="Convex Tools">
        <p>Everything you need to explore, build, test, and deploy</p>
      </PageHero>

      <Section>
        <div className={styles.toolsGrid}>
          {tools.map((tool) => {
            const IconComponent = getIcon(tool.icon);
            return (
              <article key={tool.title} className={`surface-card ${styles.toolCard}`}>
                <div className={styles.cardHeader}>
                  <IconComponent size={24} strokeWidth={1.5} aria-hidden="true" className={styles.cardIcon} />
                  <h2 className={styles.cardTitle}>{tool.title}</h2>
                </div>
                <p className={styles.cardDesc}>{tool.description}</p>
                <div className={styles.cardLinks}>
                  {tool.links.map((link) => {
                    const ext = link.isExternal ?? false;
                    const inner = (
                      <>
                        <span>{link.name}</span>
                        {ext && <ArrowUpRight size={16} aria-hidden="true" className={styles.cardLinkIcon} />}
                      </>
                    );
                    return ext ? (
                      <ExtLink
                        key={link.href + link.name}
                        href={link.href}
                        className="btn btn-secondary btn-sm"
                      >
                        {inner}
                      </ExtLink>
                    ) : (
                      <Link key={link.href + link.name} href={link.href} className="btn btn-secondary btn-sm">
                        {inner}
                      </Link>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </Section>

      <Section>
        <SectionHeader title="Quick Start" subtitle="Get up and running with the Convex CLI" />
        <div className="step-list">
          <div className="surface-card step-card">
            <span className="step-number">1</span>
            <div className="step-content">
              <h3 className="step-title">Install Java 21+</h3>
              <div className={styles.codeWell} tabIndex={0} role="region" aria-label="Check Java version command">
                <code>java --version</code>
              </div>
              <p className="step-note">
                Download from{" "}
                <ExtLink href="https://adoptium.net/temurin/releases/">
                  Eclipse Temurin
                </ExtLink>
                {" "}or{" "}
                <ExtLink href="https://www.oracle.com/java/technologies/downloads/">
                  Oracle JDK
                </ExtLink>
              </p>
            </div>
          </div>
          <div className="surface-card step-card">
            <span className="step-number">2</span>
            <div className="step-content">
              <h3 className="step-title">Download convex.jar</h3>
              <div className={styles.codeWell} tabIndex={0} role="region" aria-label="Download convex.jar command">
                <code>curl -fL -o convex.jar https://github.com/Convex-Dev/convex/releases/latest/download/convex.jar</code>
              </div>
              <p className="step-note">
                Or download from the{" "}
                <ExtLink href="https://docs.convex.world/docs/products/convex-cli">
                  CLI documentation
                </ExtLink>
              </p>
            </div>
          </div>
          <div className="surface-card step-card">
            <span className="step-number">3</span>
            <div className="step-content">
              <h3 className="step-title">Run the CLI</h3>
              <div className={styles.codeWell} tabIndex={0} role="region" aria-label="Run Convex CLI command">
                <code>java -jar convex.jar</code>
              </div>
              <p className="step-note">
                See{" "}
                <ExtLink href="https://docs.convex.world/docs/products/convex-cli">
                  full CLI docs
                </ExtLink>
                {" "}for commands and setup aliases
              </p>
            </div>
          </div>
        </div>
      </Section>

      <CtaSection
        title="Ready to build?"
        description="Explore the documentation for in-depth guides and API references."
        links={[
          { label: "Read the Docs", href: "https://docs.convex.world", external: true },
          { label: "Developer Overview", href: "/developers", variant: "secondary" },
        ]}
      />
      <StructuredData type="WebPage" metadata={metadata} path="/tools/" />
    </ContentPage>
  );
}
