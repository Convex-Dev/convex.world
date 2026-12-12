import SuperpowerPage from "@/components/SuperpowerPage";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import CtaSection from "@/components/CtaSection";
import ExtLink from "@/components/ExtLink";
import AgentLatticeAnimation from "@/components/AgentLatticeAnimation";
import { getSuperpowerMetadata } from "@/data/superpowers";
import { howAgentsConnect } from "@/data/ai-how-agents-connect";
import { capabilities } from "@/data/ai-capabilities";
import { getIcon } from "@/lib/icons";
import styles from "../superpowers.module.css";

export const metadata = getSuperpowerMetadata("/ai");

export default function AgenticEconomy() {
  return (
    <SuperpowerPage href="/ai" visual={<AgentLatticeAnimation />}>
      <Section>
        <SectionHeader title="Why Agentic" subtitle="Purpose-built for autonomous economic actors" />
        <div className={styles.pillarsGrid}>
          <article className={styles.pillarCard}>
            <h3>First-Class Participants</h3>
            <p>Agents aren&apos;t bolted-on integrations. On Convex, every account is a programmable Lisp machine. Fund an agent and it holds keys, owns tokens, signs transactions, and writes economic code autonomously.</p>
          </article>
          <article className={styles.pillarCard}>
            <h3>Symmetric Rules</h3>
            <p>Humans and agents share the same costs, the same finality, the same accountability. No second-class citizens, no privileged APIs, no separate runtimes.</p>
          </article>
          <article className={styles.pillarCard}>
            <h3>Live Code Generation</h3>
            <p>The on-chain compiler means agents generate, compile, and deploy new Convex Lisp directly on the lattice. No external toolchains, no build pipelines, no deployment gates.</p>
          </article>
        </div>
      </Section>

      <Section>
        <SectionHeader title="How Agents Connect" subtitle="From discovery to execution in milliseconds" />
        <div className={styles.stepsGrid}>
          {howAgentsConnect.map((step) => {
            const Icon = getIcon(step.icon);
            return (
              <div key={step.title} className={styles.stepCard}>
                <div className={styles.stepHeading}>
                  <Icon size={20} strokeWidth={1.75} className={styles.stepIcon} aria-hidden="true" />
                  <h3>{step.title}</h3>
                </div>
                <p className={styles.stepText}>{step.text}</p>
              </div>
            );
          })}
        </div>
      </Section>

      <Section>
        <SectionHeader title="Capabilities" subtitle="The agent toolkit on the lattice" />
        <div className={styles.twoColWrap}>
          <div className={styles.twoColGrid}>
            {capabilities.map((cap) => {
              const Icon = getIcon(cap.icon);
              return (
                <article key={cap.title} className={styles.featureCard}>
                  <Icon size={24} strokeWidth={1.75} className={styles.featureIcon} aria-hidden="true" />
                  <h4>{cap.title}</h4>
                  <p>{cap.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader title="Ecosystem" subtitle="Infrastructure and standards for the agentic economy" />
        <div className={styles.pillarsGrid}>
          <article className={styles.pillarCard}>
            <span className={styles.pillarIndex}>
              <ExtLink href="https://www.covia.ai/">covia.ai</ExtLink>
            </span>
            <h3>Covia Grid</h3>
            <p>The universal federated grid for AI, built on Convex. Covia lets models, agents and data collaborate across organisational boundaries through MCP, A2A and REST, with built-in governance.</p>
          </article>
          <article className={styles.pillarCard}>
            <span className={styles.pillarIndex}>
              <ExtLink href="https://www.thinkagents.ai/">THINK</ExtLink>
            </span>
            <h3>THINK Agent Standard</h3>
            <p>Universal framework for autonomous on-chain agents, co-developed by Convex with 70+ companies. Soul, Mind, Body architecture for sovereign digital entities.</p>
          </article>
          <article className={styles.pillarCard}>
            <span className={styles.pillarIndex}>
              <ExtLink href="https://github.com/Convex-Dev">GitHub</ExtLink>
            </span>
            <h3>Open Source</h3>
            <p>The full Convex stack is open source. Inspect, fork, contribute. Agents operate on infrastructure anyone can verify.</p>
          </article>
        </div>
      </Section>

      <CtaSection
        heading="h2"
        title="Build with agents"
        description="Connect your agent to the lattice or explore the developer tools."
        links={[
          { label: "MCP Documentation", href: "https://docs.convex.world/docs/cad/mcp", external: true },
          { label: "Developer Overview", href: "/developers", variant: "secondary" },
        ]}
      />
    </SuperpowerPage>
  );
}
