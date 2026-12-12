import Image from "next/image";
import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import PageHero from "@/components/PageHero";
import StructuredData from "@/lib/structured-data";
import styles from "./team.module.css";

interface TeamMember {
  name: string;
  role: string;
  description: string;
  imageUrl: string;
  links: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    discord?: string;
  };
}

const teamMembers: TeamMember[] = [
  {
    name: "Core Team",
    role: "Leadership & Development",
    description: "Our core team brings together decades of experience in distributed systems, cryptography, and software engineering.",
    imageUrl: "/brand/convex-mark-colour.svg",
    links: {
      github: "https://github.com/Convex-Dev",
      linkedin: "https://www.linkedin.com/company/convex-foundation/",
      twitter: "https://x.com/convex_world",
    },
  },
  {
    name: "Research Team",
    role: "R&D",
    description: "Our research team focuses on advancing the state of the art in consensus mechanisms, formal verification, and distributed systems.",
    imageUrl: "/brand/convex-mark-colour.svg",
    links: {
      github: "https://github.com/Convex-Dev",
    },
  },
  {
    name: "Community Team",
    role: "Community & Developer Relations",
    description: "Dedicated to growing and supporting our global community of developers, validators, and contributors.",
    imageUrl: "/brand/convex-mark-colour.svg",
    links: {
      discord: "https://discord.com/invite/xfYGq4CT7v",
      twitter: "https://x.com/convex_world",
    },
  },
  {
    name: "Advisory Team",
    role: "Strategic Advisors",
    description: "Industry veterans providing strategic guidance on technology, business, and ecosystem development.",
    imageUrl: "/brand/convex-mark-colour.svg",
    links: {
      linkedin: "https://www.linkedin.com/company/convex-foundation/",
    },
  },
];

export const metadata = {
  title: "Team",
  description: "Meet the people building the future of decentralised economic systems at Convex.",
};

const socialIcons: Record<string, { src: string; srcLight?: string; alt: string }> = {
  github: { src: "/images/social/github.webp", alt: "GitHub" },
  linkedin: { src: "/images/social/linkedin.webp", alt: "LinkedIn" },
  twitter: { src: "/images/social/x.svg", srcLight: "/images/social/x-black.svg", alt: "X" },
  discord: { src: "/images/social/discord.webp", alt: "Discord" },
};

export default function Team() {
  return (
    <ContentPage noLatticeBg>
      <PageHero centered title="Our Team">
        <p className="page-hero-lead">
          Meet the people building the future of decentralised economic systems
        </p>
      </PageHero>

      <section className={styles.grid} aria-label="Teams">
        {teamMembers.map((member) => (
          <article key={member.name} className={`surface-card ${styles.card}`}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.name}>{member.name}</h2>
                <p className={styles.role}>{member.role}</p>
              </div>
              <Image
                src={member.imageUrl}
                alt=""
                width={35}
                height={40}
                className={styles.mark}
              />
            </div>
            <p className={styles.description}>{member.description}</p>
            <div className={styles.links}>
              {Object.entries(member.links).map(([platform, url]) => {
                if (!url) return null;
                const icon = socialIcons[platform];
                if (!icon) return null;
                return (
                  <ExtLink
                    key={platform}
                    href={url}
                    className={styles.socialLink}
                    aria-label={`${member.name} on ${icon.alt}`}
                  >
                    {icon.srcLight ? (
                      <>
                        <Image
                          src={icon.src}
                          alt=""
                          width={18}
                          height={18}
                          className={`${styles.socialIcon} ${styles.iconDark}`}
                        />
                        <Image
                          src={icon.srcLight}
                          alt=""
                          width={18}
                          height={18}
                          className={`${styles.socialIcon} ${styles.iconLight}`}
                        />
                      </>
                    ) : (
                      <Image
                        src={icon.src}
                        alt=""
                        width={24}
                        height={24}
                        className={styles.socialIcon}
                      />
                    )}
                  </ExtLink>
                );
              })}
            </div>
          </article>
        ))}
      </section>
      <StructuredData type="AboutPage" metadata={metadata} path="/team/" />
    </ContentPage>
  );
}
