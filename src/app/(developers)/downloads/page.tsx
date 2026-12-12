import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import SectionHeader from "@/components/SectionHeader";
import Section from "@/components/Section";
import InstallCommands, { CopyBlock } from "@/components/InstallCommands";
import StructuredData from "@/lib/structured-data";
import { CONVEX_RELEASE_VERSION } from "@/data/release";
import styles from "./downloads.module.css";

export const metadata = {
  title: "Downloads — Install Convex",
  description: "Download Convex — one-command install scripts, release builds, Docker images, and source code. Run a decentralised peer node in minutes.",
  keywords: ["download Convex", "install Convex", "Convex peer", "Docker image", "build from source", "Convex CLI", "run peer node"],
};

export default function Downloads() {
  return (
    <ContentPage>
      <Section>
        <header className={styles.heroHeader}>
          <h1 className={styles.heroTitle}>Quick Install</h1>
          <p className="page-hero-lead">One command to install Convex and add it to your PATH</p>
        </header>
        <InstallCommands />
        <p className={styles.prereq}>
          Requires{" "}
          <ExtLink href="https://adoptium.net/temurin/releases/">
            Java 21+
          </ExtLink>
          . The installer checks and will tell you if Java is missing.
        </p>
      </Section>

      <Section>
        <SectionHeader
          number="002"
          title="Direct Download"
          subtitle="Download convex.jar and run it with java -jar"
        />
        <div className={styles.releaseGrid}>
          <article className={`surface-card ${styles.releaseCard}`}>
            <h3>Latest Stable Release</h3>
            <p>
              Production-ready build, fully tested. Recommended for most users.
            </p>
            <div className={styles.releaseLinks}>
              <ExtLink
                href="https://github.com/Convex-Dev/convex/releases/latest/download/convex.jar"
                className="btn btn-primary btn-sm"
              >
                <span>Download convex.jar</span>
              </ExtLink>
              <ExtLink
                href="https://github.com/Convex-Dev/convex/releases/latest"
                className="btn btn-secondary btn-sm"
              >
                <span>Release Notes</span>
              </ExtLink>
            </div>
          </article>

          <article className={`surface-card ${styles.releaseCard}`}>
            <h3>All Releases</h3>
            <p>
              Browse all versions with changelogs. Pin to a specific version for
              production deployments.
            </p>
            <div className={styles.releaseLinks}>
              <ExtLink
                href="https://github.com/Convex-Dev/convex/releases"
                className="btn btn-secondary btn-sm"
              >
                <span>GitHub Releases</span>
              </ExtLink>
            </div>
          </article>
        </div>
        <p className={styles.note}>
          <strong>First run:</strong> the jar is not code-signed, so double-clicking it can
          trigger a Gatekeeper (macOS) or SmartScreen (Windows) prompt. Running it from a
          terminal with <code>java -jar convex.jar</code> avoids that. To keep double-clicking:
          on macOS right-click the jar and choose Open once (or run{" "}
          <code>xattr -dr com.apple.quarantine convex.jar</code>); on Windows choose
          More info, then Run anyway.
        </p>
      </Section>

      <Section>
        <SectionHeader
          number="003"
          title="Docker"
          subtitle="Run a Convex peer in a container"
        />
        <div className="step-list">
          <div className="surface-card step-card">
            <span className="step-number">1</span>
            <div className="step-content">
              <h3 className="step-title">Pull the image</h3>
              <CopyBlock text="docker pull convexlive/convex:latest" />
            </div>
          </div>
          <div className="surface-card step-card">
            <span className="step-number">2</span>
            <div className="step-content">
              <h3 className="step-title">Run a peer</h3>
              <CopyBlock text="docker run -p 8080:8080 -p 18888:18888 convexlive/convex" />
            </div>
          </div>
        </div>
        <p className={styles.note}>
          The image starts a peer by default, serving the HTTP API on port 8080 and the
          peer protocol on port 18888. Available tags: <code>latest</code> (stable) or a
          specific version like <code>{CONVEX_RELEASE_VERSION}</code>.{" "}
          <ExtLink href="https://hub.docker.com/r/convexlive/convex">
            View on Docker Hub
          </ExtLink>
        </p>
      </Section>

      <Section>
        <SectionHeader
          number="004"
          title="Build from Source"
          subtitle="Clone the repository and build with Maven"
        />
        <div className="step-list">
          <div className="surface-card step-card">
            <span className="step-number">1</span>
            <div className="step-content">
              <h3 className="step-title">Clone the repository</h3>
              <CopyBlock text="git clone https://github.com/Convex-Dev/convex.git" />
            </div>
          </div>
          <div className="surface-card step-card">
            <span className="step-number">2</span>
            <div className="step-content">
              <h3 className="step-title">Build</h3>
              <CopyBlock text="cd convex && mvn clean install" />
              <p className={`step-note ${styles.stepNote}`}>
                Requires Java 21+ and Maven 3.7+. The built JAR is at{" "}
                <code>convex-integration/target/convex.jar</code>
              </p>
            </div>
          </div>
        </div>
      </Section>

      <StructuredData type="WebPage" metadata={metadata} path="/downloads/" />
    </ContentPage>
  );
}
