import Head from "next/head";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";

import {
  DEFAULT_SOCIAL_IMAGE,
  OPEN_GRAPH_LOCALES,
  absoluteUrl,
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildWebPageSchema,
  buildWebsiteSchema,
  isIndexingAllowed,
  languageAlternates,
} from "../../lib/seo";
import { SITE_NAME, SITE_URL } from "../../lib/siteConfig";

const ORGANIZATION_DESCRIPTION =
  "DealMine is an AI-powered B2B intelligence platform for company discovery, buying signals, public tenders, company monitoring and competitive insights.";

function safeJson(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function SeoHead({
  title,
  description,
  path = "",
  image = DEFAULT_SOCIAL_IMAGE,
  imageAlt = "DealMine — AI-powered B2B intelligence",
  pageLabel,
  includeWebsite = false,
  noindex = false,
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const locale = router.locale || "en";
  const canonical = absoluteUrl(path, locale);
  const socialImage = new URL(image, SITE_URL).toString();
  const indexingAllowed = isIndexingAllowed() && !noindex;
  const breadcrumb = Boolean(pageLabel && path);
  const graph = [
    buildWebPageSchema({
      canonical,
      title,
      description,
      locale,
      breadcrumb,
    }),
  ];

  if (includeWebsite) {
    graph.unshift(
      buildOrganizationSchema(t(ORGANIZATION_DESCRIPTION)),
      buildWebsiteSchema(description),
    );
  }

  if (breadcrumb) {
    graph.push(
      buildBreadcrumbSchema({
        canonical,
        homeLabel: t("Home"),
        pageLabel,
      }),
    );
  }

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} key="description" />
      <meta
        name="robots"
        content={indexingAllowed ? "index, follow" : "noindex, nofollow"}
        key="robots"
      />
      <link rel="canonical" href={canonical} key="canonical" />

      {languageAlternates(path).map(({ hrefLang, href }) => (
        <link
          key={`hreflang-${hrefLang}`}
          rel="alternate"
          hrefLang={hrefLang}
          href={href}
        />
      ))}

      <meta property="og:type" content="website" key="og:type" />
      <meta property="og:site_name" content={SITE_NAME} key="og:site_name" />
      <meta property="og:title" content={title} key="og:title" />
      <meta
        property="og:description"
        content={description}
        key="og:description"
      />
      <meta property="og:url" content={canonical} key="og:url" />
      <meta
        property="og:locale"
        content={OPEN_GRAPH_LOCALES[locale] || OPEN_GRAPH_LOCALES.en}
        key="og:locale"
      />
      {Object.entries(OPEN_GRAPH_LOCALES)
        .filter(([language]) => language !== locale)
        .map(([language, content]) => (
          <meta
            key={`og-locale-${language}`}
            property="og:locale:alternate"
            content={content}
          />
        ))}
      <meta property="og:image" content={socialImage} key="og:image" />
      <meta property="og:image:width" content="1200" key="og:image:width" />
      <meta property="og:image:height" content="630" key="og:image:height" />
      <meta property="og:image:alt" content={imageAlt} key="og:image:alt" />

      <meta name="twitter:card" content="summary_large_image" key="twitter:card" />
      <meta name="twitter:title" content={title} key="twitter:title" />
      <meta
        name="twitter:description"
        content={description}
        key="twitter:description"
      />
      <meta name="twitter:image" content={socialImage} key="twitter:image" />
      <meta name="twitter:image:alt" content={imageAlt} key="twitter:image:alt" />

      {process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && (
        <meta
          name="google-site-verification"
          content={process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION}
          key="google-site-verification"
        />
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJson({
            "@context": "https://schema.org",
            "@graph": graph,
          }),
        }}
      />
    </Head>
  );
}
