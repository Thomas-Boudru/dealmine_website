/** @type {import('next').NextConfig} */
const nextConfig = {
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
