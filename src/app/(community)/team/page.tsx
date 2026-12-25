import { pageMetadata } from '@/lib/metadata';
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import ContentPage from "@/components/ContentPage";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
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
    description: "Dedicated to growing and supporting our global community of developers, peer operators, and contributors.",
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

const linkLabels: Record<keyof TeamMember["links"], string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  twitter: "X",
  discord: "Discord",
};

export default function Team() {
  return (
    <ContentPage>
      <PageHero className="tools-hero" eyebrow="// People" title="Our Team">
        <p>Meet the people building the future of decentralised economic systems</p>
      </PageHero>

      <Section>
        <div className="grid-responsive">
          {teamMembers.map((member) => (
            <article key={member.name} className="hover-card tool-card">
              <div className="tool-card-header">
                <div className="tool-card-icon">
                  <Image src={member.imageUrl} alt="" width={28} height={32} />
                </div>
                <h2>{member.name}</h2>
              </div>
              <p>
                <strong>{member.role}.</strong> {member.description}
              </p>
              <div className="tool-card-links">
                {(Object.keys(linkLabels) as (keyof TeamMember["links"])[]).map((platform) => {
                  const url = member.links[platform];
                  return url && (
                    <ExtLink key={platform} href={url} className="tool-card-link">
                      <span>{linkLabels[platform]}</span>
                      <ArrowUpRight size={14} aria-hidden />
                    </ExtLink>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </Section>
      <StructuredData type="AboutPage" metadata={metadata} path="/team/" />
    </ContentPage>
  );
}
