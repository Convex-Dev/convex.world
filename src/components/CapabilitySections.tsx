import Link from 'next/link';
import { CapabilityGraphic } from './CapabilityGraphics';
import styles from './CapabilitySections.module.css';

type CapabilityId =
  | 'consensus'
  | 'scale'
  | 'performance'
  | 'developer'
  | 'agentic'
  | 'mission';

interface CtaLink {
  label: string;
  href: string;
  external?: boolean;
}

interface CapabilitySection {
  id: CapabilityId;
  subtitle: string;
  title: string;
  description: string;
  cta: CtaLink;
  secondaryCta?: CtaLink;
}

const capabilities: CapabilitySection[] = [
  {
    id: 'consensus',
    subtitle: 'No Chains, No Delays',
    title: 'Converge to Truth',
    description: 'Convergent Proof of Stake achieves deterministic finality in milliseconds. Not a linear chain—a lattice where all participants observe the same truth simultaneously.',
    cta: { label: 'Read Whitepaper', href: 'https://docs.convex.world/docs/overview/convex-whitepaper', external: true },
  },
  {
    id: 'scale',
    subtitle: 'Lattice Data Fabric',
    title: 'Scale Without Limits',
    description: 'No shards, no rollups—true horizontal scalability. The lattice is a global data fabric: self-healing, automatically replicated, and infinitely scalable on a P2P, self-sovereign basis.',
    cta: { label: 'Explore Lattice', href: 'https://docs.convex.world/docs/overview/lattice', external: true },
  },
  {
    id: 'performance',
    subtitle: 'Economic Physics',
    title: 'Execute Predictably',
    description: 'Juice measures computational cost. Memory is recyclable. State converges deterministically. Designed for 100,000+ transactions per second, with predictable, accountable resource consumption.',
    cta: { label: 'View Benchmarks', href: 'https://docs.convex.world/docs/overview/performance', external: true },
  },
  {
    id: 'developer',
    subtitle: 'Convex Lisp',
    title: 'Express Economic Logic',
    description: 'One line can define a complete economic transaction. Offers resolve to settlements. Constraints are visible. Build systems where humans and autonomous agents participate under the same rules.',
    cta: { label: 'Language Guide', href: 'https://docs.convex.world/docs/cad/lisp', external: true },
    secondaryCta: { label: 'Try in Sandbox', href: '/sandbox', external: false },
  },
  {
    id: 'agentic',
    subtitle: 'Human + Agent Co-Participation',
    title: 'Coordinate Autonomously',
    description: 'Humans define intent and constraints. Autonomous agents execute logic continuously. Both share the same costs, the same finality, the same accountability.',
    cta: { label: 'Agent Architecture', href: '/ai', external: false },
  },
  {
    id: 'mission',
    subtitle: 'Public Infrastructure',
    title: 'Govern for All',
    description: 'Convex Foundation operates for the benefit of all participants. Open-source, inspectable, and accountable—infrastructure for deterministic economic systems.',
    cta: { label: 'Governance Model', href: 'https://docs.convex.world/docs/overview/governance', external: true },
    secondaryCta: { label: 'Read Manifesto', href: 'https://docs.convex.world/docs/overview/manifesto', external: true },
  },
];

export default function CapabilitySections() {
  return (
    <section className={styles.section} aria-label="Core capabilities">
      <div className={styles.grid}>
        {capabilities.map((cap) => (
          <article key={cap.id} className={styles.item}>
            <div className={styles.graphic} aria-hidden="true">
              <CapabilityGraphic id={cap.id} />
            </div>

            <div className={styles.content}>
              <h2 className={styles.title}>{cap.title}</h2>
              <p className={styles.subtitle}>{cap.subtitle}</p>
              <p className={styles.description}>{cap.description}</p>
              <div className={styles.ctas}>
                <Link
                  href={cap.cta.href}
                  className={styles.ctaPrimary}
                  target={cap.cta.external ? '_blank' : undefined}
                  rel={cap.cta.external ? 'noopener noreferrer' : undefined}
                >
                  <span className={styles.ctaLabel}>{cap.cta.label}</span>
                </Link>
                {cap.secondaryCta && (
                  <Link
                    href={cap.secondaryCta.href}
                    className={styles.ctaSecondary}
                    target={cap.secondaryCta.external ? '_blank' : undefined}
                    rel={cap.secondaryCta.external ? 'noopener noreferrer' : undefined}
                  >
                    <span className={styles.ctaLabel}>{cap.secondaryCta.label}</span>
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
