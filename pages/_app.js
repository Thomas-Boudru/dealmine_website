import { useMemo } from "react";
import Head from "next/head";
import { I18nextProvider } from "react-i18next";
import { Manrope, Space_Grotesk } from "next/font/google";
import { createI18nInstance } from "../i18n/i18n";
import { EarlyAccessProvider } from "../components/common/EarlyAccessContext";
import { AnalyticsConsentProvider } from "../components/common/AnalyticsConsent";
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

  return (
    <I18nextProvider i18n={i18n}>
      <AnalyticsConsentProvider>
        <EarlyAccessProvider>
          <div className={`app ${headingFont.variable} ${bodyFont.variable}`}>
            <Head>
              <title>{i18n.t("DealMine")} | {i18n.t("B2B Sales & Market Intelligence")}</title>
              <meta name="description" content={i18n.t("B2B Sales & Market Intelligence")} />
            </Head>
            <Component {...pageProps} />
          </div>
        </EarlyAccessProvider>
      </AnalyticsConsentProvider>
    </I18nextProvider>
  );
}
