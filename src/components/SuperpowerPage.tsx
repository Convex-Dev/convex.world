import { type ReactNode } from "react";
import { ArrowUpRight, BookOpen } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import StructuredData from "@/lib/structured-data";
import Highlights from "@/components/Highlights";
import { getSuperpowerMetadata, getSuperpowerPage, buildHeroTitle } from "@/data/superpowers";
import styles from "./SuperpowerPage.module.css";

interface SuperpowerPageProps {
  href: string;
  visual?: ReactNode;
  /** Rendered below the hero description. Defaults to the highlights grid from superpowers. */
  heroMeta?: ReactNode;
  /** Rich content panel displayed below heroMeta (or the default highlights). */
  heroContent?: ReactNode;
  children: ReactNode;
}

export default function SuperpowerPage({ href, visual, heroMeta, heroContent, children }: SuperpowerPageProps) {
  const metadata = getSuperpowerMetadata(href);
  const page = getSuperpowerPage(href);
  const cleanTag = page.tag.replace(/^\/\/\s*/, "");
  const hasRight = Boolean(visual || heroContent);
  const defaultMeta = <Highlights items={page.highlights} />;

  return (
    <ContentPage>
      <div className={styles.heroContainer}>
        <section className={hasRight ? `${styles.hero} ${styles.heroSplit}` : `${styles.hero} ${styles.heroSingle}`}>
          <div className={styles.heroContent}>
            {cleanTag && <span className={styles.tag}>{cleanTag}</span>}
            <h1 className={styles.heroTitle}>{buildHeroTitle(page)}</h1>
            <p className={styles.heroDesc}>{page.description}</p>
            {heroMeta !== undefined ? heroMeta : defaultMeta}
          </div>
          {hasRight && (
            <div className={styles.heroRight}>
              {visual && <div className={styles.heroVisual}>{visual}</div>}
              {heroContent && <div className={styles.heroPanel}>{heroContent}</div>}
            </div>
          )}
        </section>
      </div>
      <div className={styles.body}>{children}</div>
      {page.docs && page.docs.length > 0 && (
        <section className={styles.docsSection}>
          <div className={styles.docsHeader}>
            <BookOpen size={20} strokeWidth={1.75} aria-hidden="true" />
            <h2>Documentation &amp; References</h2>
          </div>
          <div className={styles.docsGrid}>
            {page.docs.map((doc) => (
              <ExtLink key={doc.href} href={doc.href} className={styles.docCard}>
                <span className={styles.docLabel}>
                  <span className={styles.docLabelText}>{doc.label}</span>
                  <ArrowUpRight size={16} strokeWidth={1.75} className={styles.docIcon} aria-hidden="true" />
                </span>
                {doc.description && <span className={styles.docDesc}>{doc.description}</span>}
              </ExtLink>
            ))}
          </div>
        </section>
      )}
      <StructuredData type="WebPage" metadata={metadata} path={`${href}/`} />
    </ContentPage>
  );
}
