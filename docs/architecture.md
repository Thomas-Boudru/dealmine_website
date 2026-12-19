# Frontend architecture

## Repository responsibility

This repository is Dealmine's single Next.js frontend. It currently implements
the public marketing website and its early-access flow. It will progressively
gain public company pages and authenticated SaaS routes. Business APIs, data
acquisition, normalization, enrichment, authorization, and privileged database
operations remain backend responsibilities.

## Implemented structure

```text
pages/                    Routes, page composition, metadata, and API routes
features/
  early-access/           Early-access provider, modal, and feature styles
  marketing/              Marketing pages, UI, demos, data, hooks, utilities, styles
components/
  analytics/              Shared analytics-consent UI and provider
  seo/                    Shared SEO metadata component
  ui/                     Generic reusable UI primitives
emails/                   Email presentation templates
i18n/                     Request-isolated i18next setup
locales/                  English, French, and Dutch frontend translations
lib/                      Shared technical and server infrastructure
styles/                   Global reset, typography, and design tokens
assets/                   Source assets
public/                   Publicly served assets and SEO files
scripts/                  Existing maintenance and validation scripts
```

Framework entry points remain where Next.js expects them. The early-access
handler stays in `pages/api/early-access.js`, and its email template stays in
`emails/`. Marketing demonstration code is intentionally owned by marketing;
it is not a partial implementation of future company or financial products.

## Ownership and dependencies

- `pages/` may compose feature pages and shared components.
- A feature owns its domain presentation, interactions, data, hooks, utilities,
  and CSS Modules unless another feature demonstrably reuses them.
- Features may depend on `components/`, `hooks/`, `lib/`, `i18n/`, and
  `locales/`. Shared code must not import from a feature.
- Cross-feature imports should be explicit and limited to deliberate public
  feature capabilities. Avoid barrel files and wrapper-only components.
- `lib/` is for shared technical infrastructure, not feature-specific helpers.

## Routing direction

The Pages Router and current locale URLs remain authoritative: English uses
unprefixed routes, while French and Dutch use `/fr` and `/nl`. Existing public
URLs, redirects, metadata, and locale behavior must remain stable.

Future public routes belong under `pages/companies/`. Future authentication
routes belong under `pages/auth/`, and authenticated product routes under
`pages/app/`. Route files should remain thin and delegate domain UI to features.
Public and authenticated company profiles should reuse the same company and
financial feature components rather than duplicate them.

Future public company identities should use stable country and registration
identifiers plus a readable slug, for example
`/companies/be/0407678825/mctechnics`. Localized equivalents must retain
canonical URLs, hreflang links, structured data, and localized metadata. No such
routes are implemented yet.

## Future feature organization

Create a feature only when implementing real functionality. Company identity,
overview, locations, governance, ownership, relationships, technology, and news
belong in `features/companies/`. Reusable statement, ratio, workforce,
investment, and chart presentation may belong in `features/financials/` when it
is required by actual company, search, dashboard, or report screens. Similar
ownership applies to search, portfolios, signals, tenders, reports,
notifications, workspaces, billing, and settings. Do not pre-create these
directories.

## API and security boundaries

The browser will consume `dealmine-api` for business data through a small,
centralized client when concrete endpoints exist. The frontend owns display and
interaction; the API owns business logic, authorization, permissions, and
accounting definitions; the data repository owns acquisition and normalization.
Supabase credentials and privileged operations must remain server-only. Existing
Next.js API behavior is preserved until an explicit migration is approved.

## Internationalization

Static interface text uses flat, explicit English source keys with matching
entries in every locale file. The Next.js route locale, server-created i18next
instance, client locale, and document language must stay synchronized.

Future official reference labels and translated business data are API data, not
frontend translation keys. The API should return appropriate multilingual
labels, descriptions, news, and intelligence content while the locale files
continue to own static interface copy. Adding a locale must not require feature
reorganization.

## SEO

Preserve titles, descriptions, canonicals, hreflang, Open Graph and social
metadata, structured data, indexing directives, redirects, sitemap, robots,
manifest, and public asset URLs. Future company pages must add stable canonical
handling and localized structured metadata without changing existing marketing
SEO behavior.

## Adding code

Add route concerns to `pages/`, domain behavior to its feature, reusable UI to
`components/` only after genuine reuse is established, and shared technical
infrastructure to `lib/`. Keep global tokens and resets in `styles/`; keep
component-specific styles with their owner. Prefer extending these boundaries
over creating parallel architectures.
