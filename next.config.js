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
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "dealmine.io" }],
        destination: "https://www.dealmine.io/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
      return [
        {
          source: "/:path*",
          headers: [
            {
              key: "X-Robots-Tag",
              value: "noindex, nofollow",
            },
          ],
        },
      ];
    }

    return [];
  },
};

module.exports = nextConfig;
