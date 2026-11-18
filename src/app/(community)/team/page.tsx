import { pageMetadata } from '@/lib/metadata';
import Image from "next/image";
import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import StructuredData from "@/lib/structured-data";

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

export const metadata = pageMetadata('/team', {
  title: "Team",
  description: "Meet the people building the future of decentralised economic systems at Convex.",
});

const socialIcons: Record<string, { src: string; alt: string }> = {
  github: { src: "/images/social/github.webp", alt: "GitHub" },
  linkedin: { src: "/images/social/linkedin.webp", alt: "LinkedIn" },
  twitter: { src: "/images/social/x.webp", alt: "X" },
  discord: { src: "/images/social/discord.webp", alt: "Discord" },
};

export default function Team() {
  return (
    <ContentPage noLatticeBg>
      <div className="container">
        <div className="hero-section">
          <h1>Our Team</h1>
          <p className="intro-text">
            Meet the people building the future of decentralised economic systems
          </p>
        </div>

        <div className="tools-grid">
          {teamMembers.map((member) => (
            <article key={member.name} className="card">
              <div className="endpoint-header">
                <div>
                  <h3>{member.name}</h3>
                  <p className="role-text">{member.role}</p>
                </div>
                <Image
                  src={member.imageUrl}
                  alt={`${member.name} Icon`}
                  width={35}
                  height={40}
                />
              </div>
              <p className="description-text">{member.description}</p>
              <div>
                {Object.entries(member.links).map(([platform, url]) => {
                  if (!url) return null;
                  const icon = socialIcons[platform];
                  if (!icon) return null;
                  return (
                    <ExtLink key={platform} href={url}>
                      <Image src={icon.src} alt={icon.alt} width={24} height={24} />
                    </ExtLink>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </div>
      <StructuredData type="AboutPage" metadata={metadata} path="/team/" />
    </ContentPage>
  );
}
