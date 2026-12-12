import Link from "next/link";
import { Mail, MapPin, Building2, ArrowUpRight, Github, Download } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import StructuredData from "@/lib/structured-data";
import { messagingPillars, techSpecs } from "@/data/press";
import styles from "./press.module.css";

export const metadata = {
  title: "Press",
  description:
    "Official descriptions, technical facts, and media assets for accurate coverage of Convex.",
};

export default function Press() {
  return (
    <ContentPage>
      <PageHero centered eyebrow="Press & Media" title="Convex Media Resources">
        <p className={styles.heroQuote}>
          We build deterministic shared economic infrastructure for humans and
          autonomous agents.
        </p>
        <p className="page-hero-lead">
          Official descriptions, technical facts, and media assets for accurate
          coverage of Convex.
        </p>
      </PageHero>

      <Section>
        <SectionHeader
          title="About Convex"
          subtitle="Official description for media use"
        />
        <div className={`surface-card ${styles.boilerplate}`}>
          <p>
            We are the Convex Foundation, a non-profit organisation stewarding
            the Convex network.
          </p>
          <p>
            Convex is a deterministic economic system that provides shared
            global state for humans and autonomous agents. It unifies compute,
            data, and value into a single execution fabric, enabling real-time
            coordination and transaction finality without centralised control.
          </p>
          <p>
            Convex is built on a Lattice Data Fabric and Convergent Proof of
            Stake, allowing the network to reach consensus in milliseconds
            while scaling horizontally without sharding or rollups.
          </p>
          <p>
            Our mission is to provide open, energy-efficient, and public
            infrastructure for the next generation of economic coordination.
          </p>
        </div>
      </Section>

      <Section>
        <SectionHeader
          title="Media Kit"
          subtitle="Official logos and press materials"
        />
        <p className={styles.sectionDesc}>
          Official logos, colours, and usage guidelines are on our brand page.
          The media kit folder holds further press materials.
        </p>
        <div className={styles.mediaActions}>
          <Link href="/brand/" className="btn btn-primary">
            <Download size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Brand Assets</span>
          </Link>
          <ExtLink
            href="https://drive.google.com/drive/folders/1Zrw76dOho2PL5jtN58Ips2Docl_z6-t5?usp=drive_link"
            className="btn btn-secondary"
          >
            <span>Media Kit Folder</span>
            <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </ExtLink>
        </div>
      </Section>

      <Section>
        <SectionHeader
          title="Key Concepts"
          subtitle="Core messaging pillars"
        />
        <div className={styles.pillarsGrid}>
          {messagingPillars.map((pillar) => (
            <div key={pillar.title} className={`surface-card ${styles.pillar}`}>
              <h3>{pillar.title}</h3>
              <p>{pillar.description}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeader
          title="Technical Overview"
          subtitle="Specifications for technical press"
        />
        <div className={`surface-card ${styles.specsCard}`}>
          <dl className={styles.specs}>
            {techSpecs.map((spec) => (
              <div key={spec.label} className={styles.specRow}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section>
        <SectionHeader
          title="Convex Foundation"
          subtitle="Governance and stewardship"
        />
        <div className={styles.foundation}>
          <p>
            The Convex Foundation is a non-profit organisation responsible for
            the long-term stewardship of the Convex network. It oversees
            protocol development, ecosystem grants, and community governance.
          </p>
          <p>
            The Foundation is headquartered in Woking, United Kingdom and
            operates with a commitment to open, transparent, and
            community-driven governance.
          </p>
        </div>
      </Section>

      <Section>
        <SectionHeader
          title="Press Contact"
          subtitle="For media enquiries, research requests, or verification"
        />
        <div className={`surface-card ${styles.contactCard}`}>
          <div className={styles.contactDetails}>
            <div className={styles.contactItem}>
              <span className={styles.contactLabelRow}>
                <Mail size={16} strokeWidth={1.75} className={styles.contactIcon} aria-hidden="true" />
                <span className={styles.contactLabel}>Email</span>
              </span>
              <a href="mailto:press@convex.world" className={styles.contactEmail}>
                press@convex.world
              </a>
            </div>
            <div className={styles.contactItem}>
              <span className={styles.contactLabelRow}>
                <Building2 size={16} strokeWidth={1.75} className={styles.contactIcon} aria-hidden="true" />
                <span className={styles.contactLabel}>Organisation</span>
              </span>
              <span className={styles.contactValue}>Convex Foundation</span>
            </div>
            <div className={styles.contactItem}>
              <span className={styles.contactLabelRow}>
                <MapPin size={16} strokeWidth={1.75} className={styles.contactIcon} aria-hidden="true" />
                <span className={styles.contactLabel}>Location</span>
              </span>
              <span className={styles.contactValue}>Woking, United Kingdom</span>
            </div>
          </div>
          <div className={styles.contactLinks}>
            <ExtLink href="https://github.com/Convex-Dev" className={`btn btn-secondary btn-sm ${styles.pressLink}`}>
              <Github size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </ExtLink>
            <ExtLink href="https://discord.com/invite/xfYGq4CT7v" className={`btn btn-secondary btn-sm ${styles.pressLink}`}>
              <span>Discord</span>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </ExtLink>
          </div>
        </div>
      </Section>

      <StructuredData type="WebPage" metadata={metadata} path="/press/" />
    </ContentPage>
  );
}
