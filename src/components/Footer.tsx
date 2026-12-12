import Link from "next/link";
import ExtLink from "@/components/ExtLink";
import { PROTONET_PEER_URL } from "@/lib/networks";
import styles from "./Footer.module.css";

interface FooterLink {
  text: string;
  href: string;
}

interface FooterColumn {
  title: string;
  links: FooterLink[];
}

const footerData: FooterColumn[] = [
  {
    title: "Documentation",
    links: [
      { text: "Introduction", href: "https://docs.convex.world/docs/intro" },
      { text: "Whitepaper", href: "https://docs.convex.world/docs/overview/convex-whitepaper" },
      { text: "Core Concepts", href: "https://docs.convex.world/docs/overview/concepts" },
      { text: "Tutorials", href: "https://docs.convex.world/docs/tutorial/coins" },
      { text: "API Reference", href: `${PROTONET_PEER_URL}/swagger` }
    ]
  },
  {
    title: "Participate",
    links: [
      { text: "Discord", href: "https://discord.com/invite/xfYGq4CT7v" },
      { text: "GitHub", href: "https://github.com/Convex-Dev" },
      { text: "X", href: "https://x.com/convex_world" }
    ]
  },
  {
    title: "Resources",
    links: [
      { text: "Blog", href: "https://docs.convex.world/blog" },
      { text: "Ecosystem", href: "/ecosystem" },
      { text: "Awesome Lattice", href: "https://brittleboye.github.io/awesome-lattice/" },
      { text: "Brand Assets", href: "/brand" },
      { text: "Press", href: "/press" },
      { text: "Report an Issue", href: "https://github.com/Convex-Dev/convex.world/issues" }
    ]
  }
];

export default function Footer() {
  const renderFooterLink = (link: FooterLink) => {
    if (link.href.startsWith("/")) {
      return (
        <Link href={link.href} className={styles.link}>
          {link.text}
        </Link>
      );
    }
    return (
      <ExtLink href={link.href} className={styles.link}>
        {link.text}
      </ExtLink>
    );
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          {footerData.map((column) => (
            <div key={column.title} className={styles.column}>
              <h3 className={styles.columnHeading}>{column.title}</h3>
              <ul className={styles.linkList}>
                {column.links.map((link) => (
                  <li key={link.href}>
                    {renderFooterLink(link)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={styles.bottom}>
          <p className={styles.bottomText}>Convex Foundation — Infrastructure for deterministic economic systems</p>
        </div>
      </div>
    </footer>
  );
}
