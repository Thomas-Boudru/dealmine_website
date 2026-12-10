/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    qualities: [75, 92],
  },
  env: {
    NEXT_PUBLIC_POSTHOG_KEY:
      process.env.POSTHOG_KEY || process.env.NEXT_PUBLIC_POSTHOG_KEY || "",
    NEXT_PUBLIC_POSTHOG_HOST:
      process.env.POSTHOG_HOST || process.env.NEXT_PUBLIC_POSTHOG_HOST || "",
  },
  turbopack: {
    root: __dirname,
  },
  i18n: {
    locales: ["en", "fr", "nl"],
    defaultLocale: "en",
    localeDetection: false,
  },
};

module.exports = nextConfig;
