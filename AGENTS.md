# AGENTS.md — convex.world

The Convex website (https://convex.world): a Next.js App Router site, statically exported to `./out`
and deployed to GitHub Pages. TypeScript, React, pnpm, Vitest, Lucide icons. No Tailwind.

## Commands

```bash
pnpm install
pnpm dev        # dev server on localhost:3000 (also the `dev` entry in .claude/launch.json)
pnpm lint
pnpm typecheck
pnpm test
pnpm build      # static export; catches broken imports and missing pages
```

Run lint, typecheck, test and build before committing; CI (`.github/workflows/ci.yml`) runs the same
and smoke-tests the installer scripts.

## Branches and deploy

- `develop` is the working branch; pull requests target it.
- HAZARD: every push to `master` deploys the site (`.github/workflows/nextjs.yml`). Release by
  merging `develop` into `master`, never by committing to `master`.

## Layout

```
src/app/            App Router pages; route groups (superpowers), (developers), (community) add no URL segment
                    sitemap.ts is a hand-maintained list; globals.css is a legacy compatibility file
src/components/     one PascalCase component per file
src/data/           typed content data; shared types in types.ts
src/lib/            icon map (icons.ts), peer URLs (networks.ts), convex-api.ts adapter
src/styles/         design system: tokens.css, base.css, layout.css; README.md is the CSS architecture
public/brand/       Convex logos and site icons (see src/data/brand-assets.ts)
public/             installer scripts, redirect stubs, llms.txt, manifest.json
```

Static export only: no API routes, server actions or other runtime server features.

## Conventions

- Site content in British English (decentralised, colour) — Convex branding.
- Terms: CVM is the coin (not CVX), copper its smallest unit (1 CVM = 10^9 copper), juice the
  execution cost, actor a smart contract, CPoS Convergent Proof of Stake.
- Styling follows `src/styles/README.md`: existing tokens, no arbitrary values; new reusable styles
  in a CSS Module beside the component, not in `globals.css`.
- Pages build from `ContentPage` (or `SuperpowerPage`), `PageHero`, `Section`, `SectionHeader`,
  `CtaSection`; `ExtLink` for external links. A page that renders its own `<main>` sets
  `id={MAIN_CONTENT_ID}` (from `SkipLink`).
- Icons are referenced by name through `src/lib/icons.ts`. Draw the Convex logo with the `Logo`
  component.
- Content goes in `src/data/`, not hardcoded JSX. One home per site constant: peer URLs in
  `src/lib/networks.ts`, the displayed Convex release in `src/data/release.ts`.
- A new page needs metadata (title, description, Open Graph), an entry in `src/app/sitemap.ts`
  and, if user-facing, in `src/data/nav-dropdowns.ts`.
- Tests are `src/**/*.test.ts` beside the code, mostly data-integrity checks (sitemap, navigation,
  superpowers, redirects, brand files, logo paths); run them after adding a page, superpower or
  navigation entry. `.tsx` files are outside the test glob.
- `.claude/settings.json` is checked in; add permission rules every contributor's sessions need
  there. The repo sets no git identity.

## Release Version Bump

When Convex publishes a release: set `CONVEX_RELEASE_VERSION` in `src/data/release.ts` (plain
`x.y.z`), run `pnpm test` and `pnpm build`, commit on `develop`; it deploys when `develop` is merged
into `master`. Nothing else changes; installers and download links always fetch the latest release.

Planned work: [ROADMAP.md](ROADMAP.md).
