import Image from "next/image";
import Parser from "rss-parser";
import { ArrowUpRight, Calendar } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import CtaSection from "@/components/CtaSection";
import SectionHeader from "@/components/SectionHeader";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import StructuredData from "@/lib/structured-data";
import { socialLinks, FALLBACK_RECENT, type RecentItem } from "@/data/community-social";
import styles from "./community.module.css";

export const metadata = {
  title: "Community — Join Convex",
  description: "Join the Convex community. Connect with builders, researchers, and pioneers shaping the future of decentralised coordination. Discord, X, YouTube, and more.",
  keywords: ["Convex community", "web3 community", "decentralised community", "Discord", "developer community", "lattice community"],
};

const RSS_URL = "https://docs.convex.world/blog/rss.xml";

const contentTypeLabels = {
  blog: "Blog Post",
  announcement: "Announcement",
} as const;

function formatPubDate(raw: string | undefined): string {
  if (!raw) return "";
  try {
    const d = new Date(raw);
    return d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  } catch {
    return raw;
  }
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

async function fetchRecentFromRss(): Promise<RecentItem[]> {
  try {
    // Static exports have no runtime revalidation. Refresh the feed on each build.
    const res = await fetch(RSS_URL, { cache: "force-cache" });
    if (!res.ok) return [];
    const xml = await res.text();
    const parser = new Parser();
    const feed = await parser.parseString(xml);
    return (feed.items ?? []).slice(0, 6).map((item) => {
      const link = item.link ?? item.guid ?? "#";
      const raw = item.contentSnippet ?? item.summary ?? (item as Record<string, unknown>).description;
      const desc = (typeof raw === "string" ? raw : item.content ? stripHtml(item.content) : "") || "";
      const trimmed =
        desc.length > 200
          ? `${desc.slice(0, 200).replace(/\s+\S*$/, "")}…`
          : desc;
      return {
        type: "blog" as const,
        title: item.title ?? "Untitled",
        description: trimmed,
        date: formatPubDate(item.pubDate ?? item.isoDate),
        author: item.creator ?? "Convex",
        href: link,
        tags: item.categories ?? [],
      };
    });
  } catch {
    return [];
  }
}

export default async function Community() {
  const recentContent = await fetchRecentFromRss();
  const displayContent = recentContent.length > 0 ? recentContent : FALLBACK_RECENT;

  return (
    <ContentPage>
      <PageHero
        centered
        eyebrow="Connect with us"
        title={
          <>
            Join the{" "}
            Community
          </>
        }
      >
        <p className="page-hero-lead">
          Builders, researchers, dreamers, and pioneers from around the world are shaping the future of decentralised coordination.
        </p>
        <div className={styles.socialRow}>
          {socialLinks.map((social) => (
            <ExtLink
              key={social.key}
              href={social.href}
              className={styles.socialLink}
              aria-label={social.name}
            >
              <Image
                src={social.logo}
                alt=""
                width={28}
                height={28}
                className={social.color === "twitter" ? `${styles.socialImg} ${styles.xLogo}` : styles.socialImg}
              />
            </ExtLink>
          ))}
        </div>
      </PageHero>

      <Section>
        <SectionHeader title="Feed" subtitle="The latest from the Convex ecosystem" />
        <div className={styles.timeline}>
          {displayContent.map((item, index) => (
            <ExtLink
              key={item.href + index}
              href={item.href}
              className={`surface-card surface-card-interactive ${styles.timelineItem}`}
            >
              <div className={styles.itemContent}>
                <div className={styles.itemMeta}>
                  <span className={styles.itemType}>
                    <Calendar size={14} strokeWidth={1.75} className={styles.itemTypeIcon} aria-hidden="true" />
                    <span className={styles.itemTypeLabel}>{contentTypeLabels[item.type]}</span>
                  </span>
                  <span className={styles.itemDate}>{item.date}</span>
                  <ArrowUpRight size={16} strokeWidth={1.75} className={styles.itemArrow} aria-hidden="true" />
                </div>
                <h3 className={styles.itemTitle}>{item.title}</h3>
                <p className={styles.itemDesc}>{item.description}</p>
                <div className={styles.itemFooter}>
                  <span className={styles.itemAuthor}>By {item.author}</span>
                  <div className={styles.tags}>
                    {item.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className={styles.tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </ExtLink>
          ))}
        </div>

        <div className={styles.moreWrap}>
          <ExtLink
            href="https://docs.convex.world/blog"
            className="btn btn-secondary"
          >
            <span>View All Posts</span>
            <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </ExtLink>
        </div>
      </Section>

      <CtaSection
        title="Ready to Build the Future?"
        description="Whether you're a developer, researcher, or just curious about decentralised systems—there's a place for you here."
        links={[
          { label: "Join Discord", href: "https://discord.com/invite/xfYGq4CT7v", external: true },
          { label: "Start Building", href: "/developers", variant: "secondary" },
        ]}
      />
      <StructuredData type="WebPage" metadata={metadata} path="/community/" />
    </ContentPage>
  );
}
