# DealMine Website

The public marketing website for DealMine, built with Next.js Pages Router and JavaScript.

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

## Project conventions

See [AGENTS.md](./AGENTS.md) for the architecture, styling, translation, and accessibility conventions.

Copy `.env.example` to `.env.local` when configuring optional public site variables. Analytics and tracking are not enabled.
