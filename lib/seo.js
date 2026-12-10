import {
  DEFAULT_LOCALE,
  SITE_NAME,
  SITE_URL,
  SUPPORTED_LOCALES,
} from "./siteConfig";

export const DEFAULT_SOCIAL_IMAGE = "/images/dealmine-og.png";

export const OPEN_GRAPH_LOCALES = {
  en: "en_US",
  fr: "fr_BE",
  nl: "nl_BE",
};

export function normalizePath(path = "") {
  if (!path || path === "/") return "";
  return `/${path.replace(/^\/+|\/+$/g, "")}`;
}

export function localizedPath(path = "", locale = DEFAULT_LOCALE) {
  const normalizedPath = normalizePath(path);
  return locale === DEFAULT_LOCALE
    ? normalizedPath || "/"
    : `/${locale}${normalizedPath}`;
}

export function absoluteUrl(path = "", locale = DEFAULT_LOCALE) {
  return new URL(localizedPath(path, locale), SITE_URL).toString();
}

export function languageAlternates(path = "") {
  return [
    ...SUPPORTED_LOCALES.map((locale) => ({
      hrefLang: locale,
      href: absoluteUrl(path, locale),
    })),
    {
      hrefLang: "x-default",
      href: absoluteUrl(path, DEFAULT_LOCALE),
    },
  ];
}

export function isIndexingAllowed() {
  return !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";
}

export function buildOrganizationSchema(description) {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/logo/dealmine-logo-512.png`,
      width: 512,
      height: 512,
    },
    email: "hello@dealmine.io",
    description,
  };
}

export function buildWebsiteSchema(description) {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: "DealMine.io",
    url: SITE_URL,
    description,
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: SUPPORTED_LOCALES,
  };
}

export function buildWebPageSchema({
  canonical,
  title,
  description,
  locale,
  breadcrumb,
}) {
  const schema = {
    "@type": "WebPage",
    "@id": `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    inLanguage: locale,
  };

  if (breadcrumb) {
    schema.breadcrumb = { "@id": `${canonical}#breadcrumb` };
  }

  return schema;
}

export function buildBreadcrumbSchema({ canonical, homeLabel, pageLabel }) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${canonical}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: homeLabel,
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: pageLabel,
        item: canonical,
      },
    ],
  };
}
