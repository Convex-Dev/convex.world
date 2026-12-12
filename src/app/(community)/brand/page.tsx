import Image from "next/image";
import { Download, ArrowUpRight, Code2, Type } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import CtaSection from "@/components/CtaSection";
import StructuredData from "@/lib/structured-data";
import { logoAssets, brandColors, guidelines } from "@/data/brand-assets";
import styles from "./brand.module.css";

export const metadata = {
  title: "Brand Assets",
  description: "Official Convex logos, colours, typography, and brand guidelines for media, presentations, and partner materials.",
};

export default function Brand() {
  return (
    <ContentPage>
      <PageHero
        centered
        eyebrow="Press & Brand"
        title={
          <>
            Brand{" "}
            <span className="hero-accent">Assets</span>
          </>
        }
      >
        <p className="page-hero-lead">
          Official logos, colours, and guidelines for representing Convex
          in media, presentations, and partner materials.
        </p>
      </PageHero>

      <Section>
        <SectionHeader number="001" title="Logo Assets" subtitle="Download official Convex logos and marks" />
        <div className="grid-responsive">
          {logoAssets.map((asset) => (
            <div key={asset.name} className={`surface-card ${styles.logoCard}`}>
              <div
                className={`${styles.logoPreview} ${
                  asset.background === "light" ? styles.logoPreviewLight : styles.logoPreviewDark
                }`}
              >
                <Image
                  src={asset.svg}
                  alt={asset.name}
                  width={200}
                  height={60}
                  className={styles.logoImage}
                />
              </div>
              <div className={styles.logoInfo}>
                <h3>{asset.name}</h3>
                <p>{asset.usage}</p>
                <div className={styles.logoMeta}>
                  {[asset.svg, asset.png].map((path) => (
                    <a
                      key={path}
                      href={path}
                      download={path.split("/").pop()}
                      className={`btn btn-secondary btn-sm ${styles.downloadLink}`}
                    >
                      <Download size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>{path.endsWith(".svg") ? "SVG" : "PNG"}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeader number="002" title="Brand Colours" subtitle="The official Convex colour palette" />
        <div className={styles.colorsGrid}>
          {brandColors.map((color) => (
            <div key={color.name} className={`surface-card ${styles.colorCard}`}>
              <div
                className={styles.colorSwatch}
                style={{ backgroundColor: color.hex }}
              />
              <div className={styles.colorInfo}>
                <h4>{color.name}</h4>
                <code className={styles.colorCode}>{color.hex}</code>
                <p>{color.usage}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeader number="003" title="Usage Guidelines" subtitle="How to properly use Convex brand assets" />
        <div className={styles.guidelinesGrid}>
          {guidelines.map((guideline, index) => (
            <div key={guideline.title} className={`surface-card ${styles.guidelineCard}`}>
              <span className={styles.guidelineNumber}>0{index + 1}</span>
              <h4>{guideline.title}</h4>
              <p>{guideline.description}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeader number="004" title="Typography" subtitle="Fonts used across Convex properties" />
        <div className={styles.typographyGrid}>
          <div className={`surface-card ${styles.fontCard}`}>
            <Type size={24} strokeWidth={1.75} className={styles.fontIcon} aria-hidden="true" />
            <div className={styles.fontInfo}>
              <h4>Inter</h4>
              <p>Typeface for headings, display text, and UI.</p>
              <ExtLink
                href="https://fonts.google.com/specimen/Inter"
                className={styles.fontLink}
              >
                <span className={styles.linkLabel}>Get from Google Fonts</span>
                <ArrowUpRight size={16} strokeWidth={1.75} className={styles.linkIcon} aria-hidden="true" />
              </ExtLink>
            </div>
          </div>
          <div className={`surface-card ${styles.fontCard}`}>
            <Type size={24} strokeWidth={1.75} className={styles.fontIcon} aria-hidden="true" />
            <div className={styles.fontInfo}>
              <h4>Source Sans 3</h4>
              <p>Body text for paragraphs and long-form content.</p>
              <ExtLink
                href="https://fonts.google.com/specimen/Source+Sans+3"
                className={styles.fontLink}
              >
                <span className={styles.linkLabel}>Get from Google Fonts</span>
                <ArrowUpRight size={16} strokeWidth={1.75} className={styles.linkIcon} aria-hidden="true" />
              </ExtLink>
            </div>
          </div>
          <div className={`surface-card ${styles.fontCard}`}>
            <Code2 size={24} strokeWidth={1.75} className={styles.fontIcon} aria-hidden="true" />
            <div className={styles.fontInfo}>
              <h4>JetBrains Mono</h4>
              <p>Monospace font for code samples, terminal output, and technical content.</p>
              <ExtLink
                href="https://fonts.google.com/specimen/JetBrains+Mono"
                className={styles.fontLink}
              >
                <span className={styles.linkLabel}>Get from Google Fonts</span>
                <ArrowUpRight size={16} strokeWidth={1.75} className={styles.linkIcon} aria-hidden="true" />
              </ExtLink>
            </div>
          </div>
        </div>
      </Section>

      <CtaSection
        title="Need Something Specific?"
        description="For additional assets or custom formats, reach out to us on Discord. For press enquiries, email press@convex.world."
        links={[
          { label: "Contact on Discord", href: "https://discord.com/invite/xfYGq4CT7v", external: true },
          { label: "Email the Press Team", href: "mailto:press@convex.world", variant: "secondary" },
        ]}
      />
      <StructuredData type="WebPage" metadata={metadata} path="/brand/" />
    </ContentPage>
  );
}
