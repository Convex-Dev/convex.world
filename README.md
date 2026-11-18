# Convex.World Static Website

This is the statically exported website for [Convex](https://convex.world), a decentralised network and execution engine based on Lattice Technology. It is built with Next.js and deployed to GitHub Pages.

## About Convex

Convex is a decentralised network and execution engine for the Internet of Value, implementing a "Stateful Internet" where the network itself securely hosts and executes code and data. Key features include:

- Lattice Technology for efficient consensus and verifiability
- Global State model with immutable data structures and atomic transactions
- Lambda Calculus based VM supporting Turing complete Smart Contracts
- High transaction throughput with low latency
- 100% Green using Convergent Proof of Stake consensus
- Integrated on-chain compiler (Convex Lisp)

## Development

Use Node.js 24 and the pnpm version pinned in `package.json` (via Corepack).

Install dependencies and run the development server:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Before submitting a change, run the repository checks:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

The production build is a static export written to `out/`.
There is no production Next.js server; serve `out/` with a static HTTP server
when previewing the production build.

Dependency maintenance stays within the existing major versions unless a migration
is agreed. Run `pnpm audit` after updates. Vite is an explicit development dependency
so Vitest uses a patched version from the supported Vite 7 line.

For changes to interactive features or metadata, run the Chromium regression suite:

```bash
pnpm exec playwright install chromium
pnpm build
pnpm test:browser
```

The suite starts its own local dev server on port 4173, mocks peer requests, and
also inspects the production HTML in `out/`. CI and the deployment workflow run
these browser checks after building. Test artifacts go to `test-results/`.

Page metadata is completed by `pageMetadata()` in `src/lib/metadata.ts`, using the
page's existing title and description for canonical and social tags. Superpower
pages use it through `getSuperpowerMetadata()`. Keep the shared site URL and social
image in `src/data/site.ts`; `StructuredData` only emits JSON-LD.

## Learn More

To learn more about Convex and Next.js, check out these resources:

- [Convex Documentation](https://docs.convex.world) - learn about Convex features and capabilities
- [Convex Design Documents](https://github.com/Convex-Dev/design) - architecture and design specifications
- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API

## Deployment

Pushes to `master` are built and deployed to GitHub Pages by `.github/workflows/nextjs.yml`. Pull requests and pushes to `develop` or `master` run linting, type-checking, tests and a production build.
The deployment workflow also runs these app checks before uploading its artifact,
uses the frozen pnpm lockfile, and restricts manual deployments to `master`.
Keep work on `develop`; pushing or releasing requires separate authorisation.

## Community

Join the Convex community:
- [Discord](https://discord.com/invite/xfYGq4CT7v)
- [GitHub](https://github.com/Convex-Dev)
- [Documentation](https://docs.convex.world)
