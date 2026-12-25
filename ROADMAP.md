# convex.world Roadmap

High-level initiatives for improving the Convex website.

## Maintenance

- **Installer checksums**: the installers download a JAR without checking the upstream `convex.jar.sha256` asset. The copies here also contain local platform fixes, so a blind upstream overwrite would lose behaviour. Coordinate checksum verification with the canonical Convex installers; test failed downloads, checksum mismatches and preservation of an existing installation.
- **Major upgrades**: ESLint 10, TypeScript 7, Vite 8, Vitest 5, Lucide 1 and newer pnpm majors. Schedule these migrations separately and verify Node 24 compatibility. Keep Node types on the runtime's major version.
- **Colour contrast**: brand blue text on dark backgrounds, and light blue text on light backgrounds, fall below the WCAG AA contrast ratio. Fixing this is a palette decision.
- **Heading levels**: some card headings skip a level (`h2` to `h4`).

Browser seeds are for testing, so the sandbox wallet keeps its localStorage behaviour;
a production wallet is a separate design. The Testnet and Protonet peers are different
networks, so do not fail over between them silently.

## Social Sharing & SEO

- **Structured data** — Extend the existing Organisation, page/application and breadcrumb schemas with Article or FAQPage where appropriate
- **Accessibility audit** — Add ARIA landmarks, keyboard focus management, and screen reader testing across all pages (a skip link and reduced-motion support are in place)

## Performance & Images

- **Responsive images** — Add `<picture>` elements with `srcset` and format fallbacks (WebP/AVIF/PNG) for ecosystem logos and team photos
- **Lazy loading** — Defer off-screen animations (hex grids, lattice dots) to reduce initial bundle and paint time
- **Bundle analysis** — Profile the client-side JS bundle; consider code-splitting heavy interactive components (Sandbox, Inspector, charts)

## Content & Pages

- **Dynamic ecosystem** — Consider a CMS-backed source as the ecosystem grows; the project list already lives in typed data in `src/data/ecosystem-items.ts`
- **Use cases page** — Dedicated page with concrete examples: DeFi, AI agents, gaming, governance, supply chain
- **Comparison page** — Structured comparison of Convex vs traditional blockchains (Ethereum, Solana) on speed, cost, developer experience, and sustainability
- **Blog integration** — First-class blog section (or tighter Docusaurus integration) rather than RSS-only on the Community page

## Interactive Features

- **Peer failover** — Identify redundant peers on the same network before adding automatic fallback. Keep Testnet and Protonet selection explicit and show a clear offline state.
- **Guided sandbox** — Step-by-step tutorial mode in the REPL Sandbox walking new users through their first query, transfer, and actor call
- **Live network dashboard** — Real-time metrics page showing TPS, peer count, consensus latency, and total accounts

## Developer Experience

- **Component testing** — Extend the existing Vitest suite with component tests for the wallet, navigation, sandbox, and interactive features
- **Browser testing** — Extend the Playwright smoke suite in `e2e/` to cover additional browsers, theme switching and sandbox transactions; keyboard, metadata and peer-state regressions are already covered
- **Storybook or component catalogue** — Formalise the existing `/demo` page into a proper component showcase for design consistency

## Infrastructure

- **Preview deployments** — Deploy PR branches to preview URLs (Vercel, Netlify, or GitHub Pages environments) for design review
- **Analytics** — Privacy-respecting analytics (Plausible, Umami) to understand traffic patterns and popular content

## Design & Brand

- **Light mode polish** — Audit and refine the light theme; currently dark-first with light mode as a secondary consideration
- **Animation performance** — Profile hex grid and lattice animations on lower-end devices
- **Consistent illustration style** — Develop a reusable illustration system for feature pages beyond the current mix of animations and static graphics
