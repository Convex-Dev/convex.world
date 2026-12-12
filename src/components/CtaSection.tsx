import { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ExtLink from "@/components/ExtLink";
import styles from "./CtaSection.module.css";

interface CtaLink {
  label: string;
  href: string;
  variant?: "primary" | "secondary";
  external?: boolean;
}

interface CtaSectionProps {
  className?: string;
  title: string;
  description: string;
  links: CtaLink[];
  heading?: "h2" | "h3";
  children?: ReactNode;
}

export default function CtaSection({
  className,
  title,
  description,
  links,
  heading = "h3",
  children,
}: CtaSectionProps) {
  const Heading = heading;
  const sectionClass = className ? `${styles.cta} ${className}` : styles.cta;

  return (
    <section className={sectionClass}>
      <Heading className={styles.title}>{title}</Heading>
      <p className={styles.description}>{description}</p>
      <div className="btn-group">
        {links.map((link) => {
          const baseCls = `btn btn-${link.variant ?? "primary"}`;
          return link.external ? (
            <ExtLink key={link.href} href={link.href} className={`${baseCls} ${styles.externalBtn}`}>
              <span>{link.label}</span>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </ExtLink>
          ) : (
            <Link key={link.href} href={link.href} className={baseCls}>
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
      {children}
    </section>
  );
}
