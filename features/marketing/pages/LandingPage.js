import Header from "../components/navigation/Header";
import Hero from "../components/landing/Hero";
import Footer from "../components/navigation/Footer";
import InteractiveDemo from "../components/landing/InteractiveDemo";
import Features from "../components/landing/Features";
import SectionFrame from "../components/landing/SectionFrame";
import SectionDivider from "../components/landing/SectionDivider";
import UseCases from "../components/landing/UseCases";
import MarketCoverage from "../components/landing/MarketCoverage";
import DataSources from "../components/landing/DataSources";
import Pricing from "../components/landing/Pricing";
import FAQ from "../components/landing/FAQ";
import { useEarlyAccess } from "../../early-access/EarlyAccessContext";
import SeoHead from "../../../components/seo/SeoHead";
import { useTranslation } from "react-i18next";

import styles from "../styles/landing/LandingPage.module.css";

export default function LandingPage() {
  const { t } = useTranslation();
  const { openEarlyAccess } = useEarlyAccess();

  function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);

    if (section) {
      section.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    }
  }

  function handleEarlyAccess(properties) {
    openEarlyAccess(properties);
  }

  function handleExplore() {
    scrollToSection("interactive-demo");
  }

  return (
    <div className={styles.page}>
      <SeoHead
        title={t("Dealmine — AI-Powered B2B Intelligence & Buying Signals")}
        description={t(
          "Discover companies, uncover buying signals, explore public tenders and monitor competitors with Dealmine, your AI-powered B2B intelligence platform.",
        )}
        includeWebsite
      />

      <Header />

      <main>
        <Hero onEarlyAccess={handleEarlyAccess} onExplore={handleExplore} />

        <InteractiveDemo />

        <SectionDivider />

        <SectionFrame>
          <Features />
        </SectionFrame>

        <SectionDivider />

        <SectionFrame>
          <UseCases />
        </SectionFrame>

        <div className={styles.simpleDivider} aria-hidden="true" />

        <div className={styles.intelligenceSection}>
          <SectionFrame className={styles.marketCoverageFrame}>
            <MarketCoverage />
          </SectionFrame>

          <SectionDivider />

          <DataSources />

          <SectionDivider />

          <SectionFrame>
          <Pricing onSelectPlan={handleEarlyAccess} />
          </SectionFrame>

          <div className={styles.simpleDivider} aria-hidden="true" />

          <SectionFrame fadeBottom>
            <FAQ />
          </SectionFrame>
        </div>
      </main>

      <Footer onEarlyAccess={handleEarlyAccess} />
    </div>
  );
}
