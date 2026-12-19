# Dealmine Frontend

## Working principles

- Apply KISS, YAGNI, and DRY. Optimize for the lowest overall complexity.
- Prefer modifying an existing implementation over creating a parallel one.
- Avoid speculative architecture, unnecessary dependencies, excessive indirection, wrapper components, and barrel files.
- Keep refactoring proportionate to the task. Do not perform unrelated cleanup or formatting.
- Remove replaced or obsolete code only when its lack of use is conclusive and removal is safe.

## Architecture

- This repository contains the public website and will progressively contain the authenticated SaaS frontend. Backend business services remain in separate repositories.
- Use the Next.js Pages Router, JavaScript, and the root-level structure. Do not introduce the App Router, TypeScript, a monorepo, or `src/`.
- Keep `pages/` focused on routing, route parameters, page-level loading, metadata, composition, and authentication boundaries.
- Put domain-specific components, pages, hooks, services, utilities, data, and styles in `features/<feature>/` by default.
- Put UI in `components/` only when it is genuinely shared across feature boundaries. Extract shared code only when reuse or a common foundation is established.
- Keep shared technical infrastructure in `lib/`, shared hooks in `hooks/`, translations in `i18n/` and `locales/`, and global design foundations in `styles/`.
- Maintain clear ownership and dependency direction: routes may import features; features may import shared code; shared code must not import features.
- Avoid circular dependencies, excessive nesting, and ambiguous directories such as `common`, `misc`, or `helpers`.
- Create directories only when they contain useful current code. Do not scaffold future features or routes.
- See `docs/architecture.md` for implemented boundaries and future direction.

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
- Keep feature-specific CSS Modules within the owning feature. Keep only global styles and shared design foundations in `styles/`.
- Keep static data separate from React components and inside its owning feature unless genuinely shared.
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

## Product consistency

- Reuse existing components, styles, tokens, and interaction patterns.
- Preserve visual language, responsive behavior, accessibility, analytics, SEO, routes, and public asset URLs during refactoring.
- Do not change product behavior, copy, translations, or event names as a side effect of structural work.

## Accessibility and responsive requirements

- Use semantic HTML and accessible interactive elements with visible keyboard focus.
- Respect reduced-motion preferences when adding animation.
- Design responsively using the shared spacing tokens and test narrow viewports.
- Do not hide horizontal overflow globally to mask layout problems.

## Security and backend boundaries

- Preserve server/client execution boundaries. Never expose private credentials, privileged operations, or server-only environment variables to browser bundles.
- Keep business authorization, accounting calculations, and privileged database access in the backend.
- Do not add direct browser access to privileged business database operations.
- Centralize future business API access within the owning feature or a justified shared client; do not introduce a speculative API framework or state library.

## Testing and decisions

- Use the existing test and validation infrastructure. Add proportionate tests for meaningful behavior and regression risks; avoid redundant tests and validation-only dependencies.
- Run lint and a production build after structural or routing changes. Use existing SEO and smoke tooling when relevant.
- Make routine implementation and file-organization decisions autonomously when they follow these conventions.
- Request approval before new dependencies, material architectural changes, or business decisions outside the task scope.
- Report genuine blockers, pre-existing failures, and significant deviations clearly.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
