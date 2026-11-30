# DealMine Website

## Project architecture

- This repository contains DealMine's public marketing website only. It is not the DealMine SaaS application.
- Use the Next.js Pages Router. Keep route files in `pages/` and keep the root-level project structure; do not introduce a `src/` directory.
- Keep pages lightweight. Each page should import its corresponding main component from `components/`.
- Organize reusable UI in `components/navigation/`, `components/landing/`, `components/demo/`, and `components/common/`.
- Keep static demonstration content in `data/`, shared utilities in `lib/`, and reusable hooks in `hooks/`.
- Place fonts and public assets in `assets/` and `public/`, respectively.

## Technical stack

- Next.js and React, using JavaScript and JSX (not TypeScript).
- Pages Router internationalized routing for English (`/`), French (`/fr`), and Dutch (`/nl`).
- i18next and react-i18next for translations; create isolated i18next instances for server rendering.
- CSS Modules for component-specific styles, stored under `styles/`; global resets and design tokens live in `styles/globals.css` and `styles/variables.css`.
- Lucide React for icons and Framer Motion for future animation work.
- Yarn is the package manager. The development and production servers use port `3001`.
- ESLint uses the Next.js Core Web Vitals configuration.

## Component and CSS conventions

- Use functional React components and default exports.
- Use PascalCase for component names and component files. Use camelCase for variables, functions, and CSS class names.
- Give each component its own CSS Module under the matching folder in `styles/`.
- Keep static demo data separate from React components.
- Prefer readable, focused components and existing shared helpers over unnecessary abstractions.
- Avoid inline styles unless a value must be dynamic.

## Translation conventions

- All visible user-facing text must use `useTranslation`/i18next resources.
- Use flat, explicit, human-readable English source keys (for example, `"Find opportunities."`), not nested or opaque identifiers.
- Keep corresponding keys in `locales/en.json`, `locales/fr.json`, and `locales/nl.json`.
- Keep the server-rendered locale, initial client locale, Next.js route locale, and document `lang` synchronized.

## Design system

- Use the shared tokens in `styles/variables.css` for brand colors, typography, spacing, radii, and transitions.
- Space Grotesk is for headings; Manrope is for body text and interface text.
- The visual direction is premium and readable, combining charcoal, champagne, warm beige, and off-white.
- Keep component styling in CSS Modules; use global CSS only for resets, typography defaults, and shared behavior.

## Accessibility and responsive requirements

- Use semantic HTML and accessible interactive elements with visible keyboard focus.
- Respect reduced-motion preferences when adding animation.
- Design responsively using the shared spacing tokens and test narrow viewports.
- Do not hide horizontal overflow globally to mask layout problems.

## Incremental implementation

- Implement future landing-page sections incrementally and only as requested.
- Do not modify unrelated components or broaden a task beyond its requested scope.
- The current homepage is only a temporary technical verification page; do not treat it as the completed landing page.
- Keep the marketing website distinct from future SaaS application features. Do not add authentication, databases, payments, backend services, or API integrations here unless explicitly requested.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
