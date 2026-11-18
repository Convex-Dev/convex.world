# convex.world Roadmap

High-level initiatives for improving the Convex website.

## Repository review — 18 November 2026

The local baseline passed lint, type-checking, 112 tests and the static build.
Convex 0.8.20 already matches the latest upstream release. This maintenance pass
updates compatible dependencies (including Next.js 16.4.6 and React 19.3.1), clears
stale SDK account state when disconnecting, keeps theme switching working without
browser storage, refreshes the RSS feed on each build with a bounded timeout, and
requires app checks before deployment. Three SDK regression tests bring the suite
to 115 tests. The final lint, typecheck, test and build checks pass. `pnpm audit`
reports no known vulnerabilities (down from 90 findings), and all 389 internal
links checked across the 34 exported HTML files resolve to exported files.

Prioritised follow-up work from source review and inspection of the static export:

| Priority | Finding | Next action |
| --- | --- | --- |
| High | `WalletContext.tsx` persists private seeds as plaintext in localStorage on both Sandbox and Demo. Disconnecting stops signing but does not remove saved keys. | Agree the intended wallet scope and retention policy before changing behaviour: temporary test keys, explicit persistence, or an external wallet. Provide clear retention information and a way to remove saved keys. |
| High | `Navigation.tsx` opens desktop dropdowns only on mouse hover. `ImportKeyDialog.tsx` has no focus capture, trap or restoration, and its password input has no accessible label. | Implement keyboard navigation and dialog focus handling, with browser tests for Tab, Shift+Tab and Escape. |
| Medium | `ReplSandbox.tsx` cancels pending debounce timers but not account requests already in flight. A response for an old account or peer can replace current details; the connected indicator is not reset after a successful connection followed by a failed one. | Guard account and refresh responses against address/peer changes and reset connection state when switching peers; add delayed-response component tests. |
| Medium | `LiveInspector.tsx` can render a zero-balance account after a query error, and reads a `memory` field absent from the peer's account response. This currently affects `/demo`. | Validate lookup results, distinguish missing accounts from peer failures, and use the documented memory field/query and labelled balance units. |
| Medium | Subpages inherit the homepage Open Graph title, description and URL. Confirmed in `out/downloads/index.html`; ordinary page metadata does not override these fields. | Add page-specific social metadata while retaining the shared social image; verify the generated HTML for every public route. |
| Medium | The installers download a JAR without checking the upstream `convex.jar.sha256` asset. Installer copies also contain local platform fixes, so a blind upstream overwrite would lose behaviour. | Coordinate checksum verification with the canonical Convex installers; test failed downloads, checksum mismatches and preservation of an existing installation. |
| Maintenance | ESLint 9 is deprecated. TypeScript 7, Vitest 5, Lucide 1 and newer pnpm majors are available but are outside this compatible refresh. | Schedule these migrations separately and verify Node 24 compatibility. Keep Node types on the runtime's major version. |

Both configured peers answered read-only queries during the review, but returned
different state for account #12. This is not evidence that they are interchangeable
replicas; do not silently fail over between Testnet and Protonet. Browser interaction
tests, a full accessibility audit and installer execution were not part of this pass.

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
- **Browser testing** — Add a small Playwright smoke suite for navigation, theme switching, and the sandbox happy path
- **Storybook or component catalogue** — Formalise the existing `/demo` page into a proper component showcase for design consistency

## Infrastructure

- **Preview deployments** — Deploy PR branches to preview URLs (Vercel, Netlify, or GitHub Pages environments) for design review
- **Analytics** — Privacy-respecting analytics (Plausible, Umami) to understand traffic patterns and popular content

## Design & Brand

- **Light mode polish** — Audit and refine the light theme; currently dark-first with light mode as a secondary consideration
- **Animation performance** — Profile hex grid and lattice animations on lower-end devices
- **Consistent illustration style** — Develop a reusable illustration system for feature pages beyond the current mix of animations and static graphics
