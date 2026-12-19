import { useEffect, useMemo } from "react";
import { I18nextProvider } from "react-i18next";
import { Manrope, Space_Grotesk } from "next/font/google";
import { createI18nInstance } from "../i18n/i18n";
import { EarlyAccessProvider } from "../features/early-access/EarlyAccessContext";
import { AnalyticsConsentProvider } from "../components/analytics/AnalyticsConsent";
import "../styles/globals.css";

const headingFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const bodyFont = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export default function App({ Component, pageProps, router }) {
  const locale = router.locale || "en";
  const i18n = useMemo(() => createI18nInstance(locale), [locale]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <I18nextProvider i18n={i18n}>
      <AnalyticsConsentProvider>
        <EarlyAccessProvider>
          <div className={`app ${headingFont.variable} ${bodyFont.variable}`}>
            <Component {...pageProps} />
          </div>
        </EarlyAccessProvider>
      </AnalyticsConsentProvider>
    </I18nextProvider>
  );
}
