import Header from "./navigation/Header";
import Hero from "./landing/Hero";
import Footer from "./navigation/Footer";
import InteractiveDemo from "./landing/InteractiveDemo";
import Features from "./landing/Features";
import SectionFrame from "./landing/SectionFrame";
import SectionDivider from "./landing/SectionDivider";
import UseCases from "./landing/UseCases";
import MarketCoverage from "./landing/MarketCoverage";
import DataSources from "./landing/DataSources";
import Pricing from "./landing/Pricing";
import FAQ from "./landing/FAQ";
import { useEarlyAccess } from "./common/EarlyAccessContext";
import SeoHead from "./common/SeoHead";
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
        title={t("DealMine — AI-Powered B2B Intelligence & Buying Signals")}
        description={t(
          "Discover companies, uncover buying signals, explore public tenders and monitor competitors with DealMine, your AI-powered B2B intelligence platform.",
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
