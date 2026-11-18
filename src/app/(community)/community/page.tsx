import { pageMetadata } from '@/lib/metadata';
import Link from "next/link";
import Image from "next/image";
import Parser from "rss-parser";
import { ArrowUpRight, Calendar } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import SectionHeader from "@/components/SectionHeader";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import StructuredData from "@/lib/structured-data";
import { socialLinks, FALLBACK_RECENT, type RecentItem } from "@/data/community-social";

export const metadata = pageMetadata('/community', {
  title: "Community — Join Convex",
  description: "Join the Convex community. Connect with builders, researchers, and pioneers shaping the future of decentralised coordination. Discord, X, YouTube, and more.",
  keywords: ["Convex community", "web3 community", "decentralised community", "Discord", "developer community", "lattice community"],
});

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
    // Bypass Next's persistent fetch cache so restored build caches cannot freeze
    // the feed. A bounded request lets offline builds use the fallback content.
    const res = await fetch(RSS_URL, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return [];
    const xml = await res.text();
    const parser = new Parser();
    const feed = await parser.parseString(xml);
    return (feed.items ?? []).slice(0, 6).map((item) => {
      const link = item.link ?? item.guid ?? "#";
      const raw = item.contentSnippet ?? item.summary ?? (item as Record<string, unknown>).description;
      const desc = (typeof raw === "string" ? raw : item.content ? stripHtml(item.content) : "") || "";
      return {
        type: "blog" as const,
        title: item.title ?? "Untitled",
        description: desc.slice(0, 200) + (desc.length > 200 ? "…" : ""),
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
      {/* Hero + Social Links */}
      <PageHero
        className="community-hero"
        eyebrow="// Connect with us"
        title={
          <>
          Join the{" "}
          Community
          </>
        }
      >
        <p className="community-hero-text">Builders, researchers, dreamers, and pioneers from around the world are shaping the future of decentralised coordination.</p>
        <div className="community-social-row">
          {socialLinks.map((social) => (
            <ExtLink
              key={social.key}
              href={social.href}
              className={`community-social-link community-social-${social.color}`}
              aria-label={social.name}
            >
              <Image
                src={social.logo}
                alt={social.name}
                width={32}
                height={32}
                style={{ objectFit: "contain" }}
                className={social.color === "twitter" ? "x-logo" : ""}
              />
            </ExtLink>
          ))}
        </div>
      </PageHero>

      {/* Activity Timeline */}
      <Section className="community-section">
        <SectionHeader title="Feed" subtitle="The latest from the Convex ecosystem" />
        <div className="community-timeline">
          {displayContent.map((item, index) => (
            <ExtLink
              key={item.href + index}
              href={item.href}
              className="community-timeline-item"
            >
              <div className="community-timeline-marker">
                <div className="community-timeline-dot" />
                {index < displayContent.length - 1 && (
                  <div className="community-timeline-line" />
                )}
              </div>
              <div className="community-timeline-content">
                <div className="community-timeline-meta">
                  <span className="community-timeline-type">
                    <Calendar size={12} />
                    {contentTypeLabels[item.type]}
                  </span>
                  <span className="community-timeline-date">{item.date}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="community-timeline-footer">
                  <span className="community-timeline-author">By {item.author}</span>
                  <div className="community-timeline-tags">
                    {item.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="community-timeline-tag">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
              <ArrowUpRight size={16} className="community-timeline-arrow" />
            </ExtLink>
          ))}
        </div>

        <div className="community-more">
          <ExtLink
            href="https://docs.convex.world/blog"
            className="btn btn-secondary"
          >
            View All Posts
            <ArrowUpRight size={14} />
          </ExtLink>
        </div>
      </Section>

      {/* Community CTA */}
      <section className="page-cta community-cta">
        <div className="community-cta-content">
          <h3>Ready to Build the Future?</h3>
          <p>Whether you&apos;re a developer, researcher, or just curious about decentralised systems—there&apos;s a place for you here.</p>
          <div className="community-cta-buttons">
            <ExtLink
              href="https://discord.com/invite/xfYGq4CT7v"
              className="btn btn-primary"
            >
              Join Discord
              <ArrowUpRight size={14} />
            </ExtLink>
            <Link href="/developers" className="btn btn-secondary">
              Start Building
            </Link>
          </div>
        </div>
      </section>
      <StructuredData type="WebPage" metadata={metadata} path="/community/" />
    </ContentPage>
  );
}
