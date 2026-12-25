export interface SocialLink {
  key: string;
  name: string;
  description: string;
  action: string;
  logo: string;
  href: string;
  color: string;
}

export const socialLinks: SocialLink[] = [
  {
    key: "discord",
    name: "Discord",
    description: "Join the conversation with builders, researchers, and enthusiasts.",
    action: "Join",
    logo: "/images/social/discord.webp",
    href: "https://discord.com/invite/xfYGq4CT7v",
    color: "discord",
  },
  {
    key: "youtube",
    name: "YouTube",
    description: "Watch tutorials, demos, and deep dives into Convex technology.",
    action: "Visit",
    logo: "/images/social/youtube.svg",
    href: "https://www.youtube.com/@convex-world",
    color: "youtube",
  },
  {
    key: "x",
    name: "X",
    description: "Follow for the latest updates, announcements, and community highlights.",
    action: "Explore",
    logo: "/images/social/x.svg",
    href: "https://x.com/convex_world",
    color: "twitter",
  },
  {
    key: "blog",
    name: "Blog",
    description: "In-depth articles on technology, roadmap, and ecosystem developments.",
    action: "Read",
    logo: "/brand/convex-mark-colour.svg",
    href: "https://docs.convex.world/blog",
    color: "blog",
  },
];

export interface RecentItem {
  type: "blog" | "announcement";
  title: string;
  description: string;
  date: string;
  author: string;
  href: string;
  tags: string[];
}

/** Shown only when the blog feed cannot be fetched at build time. */
export const FALLBACK_RECENT: RecentItem[] = [
  {
    type: "blog",
    title: "A drive you can hand to an agent",
    description: "Delegating access to a DLFS drive, so an agent can work with your files.",
    date: "Jul 2026",
    author: "Mike Anderson",
    href: "https://docs.convex.world/blog/delegated-drives",
    tags: ["Convex", "DLFS", "UCAN"],
  },
  {
    type: "blog",
    title: "Garbage collecting an immutable universe",
    description: "How Etch, the Convex storage engine, reclaims space while it stays online.",
    date: "Jul 2026",
    author: "Mike Anderson",
    href: "https://docs.convex.world/blog/etch-online-gc",
    tags: ["Convex", "Data Structures", "Java"],
  },
];
