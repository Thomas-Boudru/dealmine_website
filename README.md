# Dealmine Website

The Next.js frontend for Dealmine. It currently serves the public marketing
website and is structured to add the authenticated SaaS experience
incrementally without creating a separate frontend application.

## Getting started

Requires a supported Node.js version and Yarn.

```bash
yarn install
yarn dev
```

The development server runs at [http://localhost:3001](http://localhost:3001).

## Available scripts

- `yarn dev` — start the development server on port 3001.
- `yarn build` — create a production build.
- `yarn start` — serve the production build on port 3001.
- `yarn lint` — run ESLint.

## Internationalized routes

- English (default): `/`
- French: `/fr`
- Dutch: `/nl`

Translation resources are in `locales/`; request-isolated i18next instances are created in `i18n/i18n.js`.

## Architecture

- `pages/` owns routing, page-level loading, metadata composition, and API route entry points.
- `features/marketing/` owns the current marketing pages, demonstrations, data, hooks, utilities, and styles.
- `features/early-access/` owns the early-access client experience; its API route and email template retain their framework-specific locations.
- `components/` contains UI that is genuinely shared across feature boundaries.
- `lib/` contains shared technical infrastructure, including analytics, SEO, email, and server-only clients.
- `i18n/` and `locales/` contain the translation runtime and English, French, and Dutch resources.
- `styles/` contains global styles and design tokens; feature-specific CSS Modules live with their owning feature.

See [docs/architecture.md](./docs/architecture.md) for implemented boundaries and future architectural direction. See [AGENTS.md](./AGENTS.md) for actionable development rules.

Copy `.env.example` to `.env.local` when configuring optional public site variables.
