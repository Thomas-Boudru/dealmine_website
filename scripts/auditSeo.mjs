import http from "node:http";

const origin = process.env.AUDIT_ORIGIN || "http://localhost:3001";
const productionOrigin = "https://www.dealmine.io";
const locales = ["en", "fr", "nl"];
const routes = [
  "",
  "/company-intelligence",
  "/buying-signals",
  "/public-tenders",
  "/competitive-intelligence",
  "/about",
  "/contact",
];
const assets = [
  "/favicon.ico",
  "/favicon.png",
  "/favicon-96x96.png",
  "/apple-touch-icon.png",
  "/logo/dealmine-logo-512.png",
  "/images/dealmine-og.png",
  "/site.webmanifest",
  "/robots.txt",
  "/sitemap.xml",
];

const failures = [];
const pages = [];
const internalTargets = new Set();
const metadataByLocale = Object.fromEntries(locales.map((locale) => [locale, []]));

function localizedPath(route, locale) {
  if (locale === "en") return route || "/";
  return `/${locale}${route}`;
}

function productionUrl(route, locale) {
  return `${productionOrigin}${localizedPath(route, locale)}`;
}

function expect(condition, message) {
  if (!condition) failures.push(message);
}

function attribute(tag, name) {
  return tag.match(new RegExp(`${name}=["']([^"']+)["']`, "i"))?.[1];
}

for (const route of routes) {
  for (const locale of locales) {
    const pathname = localizedPath(route, locale);
    const response = await fetch(`${origin}${pathname}`, { redirect: "manual" });
    const html = await response.text();
    const label = `${locale}:${route || "/"}`;
    const expectedCanonical = productionUrl(route, locale);

    expect(response.status === 200, `${label} returned ${response.status}`);
    expect(
      !response.headers.get("x-robots-tag")?.includes("noindex"),
      `${label} returned a noindex X-Robots-Tag`,
    );
    expect(
      new RegExp(`<html[^>]+lang=["']${locale}["']`, "i").test(html),
      `${label} has an incorrect HTML lang`,
    );
    const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1];
    const description = html.match(
      /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i,
    )?.[1];
    expect(Boolean(title), `${label} has no title`);
    expect(
      Boolean(description),
      `${label} has no meta description`,
    );
    metadataByLocale[locale].push({ route, title, description });
    expect(
      html.includes(`rel="canonical" href="${expectedCanonical}"`),
      `${label} canonical is not ${expectedCanonical}`,
    );
    expect(
      !/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(
        html,
      ),
      `${label} has a noindex meta tag`,
    );

    const alternateTags = html.match(/<link[^>]+rel=["']alternate["'][^>]*>/gi) || [];
    const alternates = Object.fromEntries(
      alternateTags.map((tag) => [
        attribute(tag, "hreflang"),
        attribute(tag, "href"),
      ]),
    );
    for (const alternateLocale of locales) {
      expect(
        alternates[alternateLocale] === productionUrl(route, alternateLocale),
        `${label} has an incorrect ${alternateLocale} hreflang`,
      );
    }
    expect(
      alternates["x-default"] === productionUrl(route, "en"),
      `${label} has an incorrect x-default hreflang`,
    );

    const jsonLdBlocks = [
      ...html.matchAll(
        /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
      ),
    ];
    expect(jsonLdBlocks.length === 1, `${label} does not have one JSON-LD block`);
    for (const block of jsonLdBlocks) {
      try {
        const data = JSON.parse(block[1]);
        const graph = data["@graph"] || [];
        expect(
          graph.some((item) => item["@type"] === "WebPage"),
          `${label} JSON-LD has no WebPage`,
        );
        if (!route) {
          expect(
            graph.some((item) => item["@type"] === "Organization"),
            `${label} homepage JSON-LD has no Organization`,
          );
          expect(
            graph.some((item) => item["@type"] === "WebSite"),
            `${label} homepage JSON-LD has no WebSite`,
          );
        } else {
          expect(
            graph.some((item) => item["@type"] === "BreadcrumbList"),
            `${label} JSON-LD has no BreadcrumbList`,
          );
        }
      } catch {
        failures.push(`${label} contains invalid JSON-LD`);
      }
    }

    expect(
      (html.match(/<h1(?:\s|>)/gi) || []).length === 1,
      `${label} does not have exactly one H1`,
    );

    for (const match of html.matchAll(/<a[^>]+href=["']([^"']+)["']/gi)) {
      const href = match[1];
      if (href.startsWith("/") && !href.startsWith("//")) {
        internalTargets.add(href.split(/[?#]/)[0] || "/");
      }
    }

    if (!route) {
      for (const navigationRoute of routes.slice(1, 6)) {
        const expectedHref = localizedPath(navigationRoute, locale);
        expect(
          html.includes(`href="${expectedHref}"`),
          `${label} does not render a link to ${expectedHref}`,
        );
      }
    }

    pages.push({ label, status: response.status, canonical: expectedCanonical });
  }
}

for (const locale of locales) {
  const metadata = metadataByLocale[locale];
  expect(
    new Set(metadata.map(({ title }) => title)).size === metadata.length,
    `${locale} pages do not have unique titles`,
  );
  expect(
    new Set(metadata.map(({ description }) => description)).size ===
      metadata.length,
    `${locale} pages do not have unique descriptions`,
  );
}

for (const target of internalTargets) {
  const response = await fetch(`${origin}${target}`, { redirect: "manual" });
  expect(
    response.status >= 200 && response.status < 400,
    `Internal link ${target} returned ${response.status}`,
  );
}

for (const asset of assets) {
  const response = await fetch(`${origin}${asset}`, { redirect: "manual" });
  expect(response.status === 200, `${asset} returned ${response.status}`);
}

const sitemapResponse = await fetch(`${origin}/sitemap.xml`);
const sitemap = await sitemapResponse.text();
for (const route of routes) {
  for (const locale of locales) {
    const url = productionUrl(route, locale);
    expect(sitemap.includes(`<loc>${url}</loc>`), `Sitemap is missing ${url}`);
  }
}

const robotsResponse = await fetch(`${origin}/robots.txt`);
const robots = await robotsResponse.text();
expect(
  robots.includes(`Sitemap: ${productionOrigin}/sitemap.xml`),
  "robots.txt has no absolute sitemap URL",
);
expect(robots.includes("Disallow: /api/"), "robots.txt does not exclude /api/");

const auditOrigin = new URL(origin);
const localAudit = ["localhost", "127.0.0.1"].includes(auditOrigin.hostname);
const redirectResponse = localAudit
  ? await new Promise((resolve, reject) => {
      const request = http.request(
        {
          hostname: auditOrigin.hostname,
          port: auditOrigin.port,
          path: "/seo-redirect-check",
          method: "GET",
          headers: { host: "dealmine.io" },
        },
        (response) => {
          response.resume();
          resolve({
            status: response.statusCode,
            location: response.headers.location,
          });
        },
      );
      request.on("error", reject);
      request.end();
    })
  : await fetch("https://dealmine.io/seo-redirect-check", {
      redirect: "manual",
    }).then((response) => ({
      status: response.status,
      location: response.headers.get("location"),
    }));
expect(
  [307, 308].includes(redirectResponse.status),
  `Non-www redirect returned ${redirectResponse.status}`,
);
expect(
  redirectResponse.location === `${productionOrigin}/seo-redirect-check`,
  "Non-www redirect target is incorrect",
);

if (failures.length) {
  console.error(`SEO audit failed with ${failures.length} issue(s):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log(
    `SEO audit passed: ${pages.length} localized pages and ${assets.length} public assets verified.`,
  );
}
