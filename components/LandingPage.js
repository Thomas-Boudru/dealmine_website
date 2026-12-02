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

import styles from "../styles/landing/LandingPage.module.css";

export default function LandingPage() {
  function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);

    if (section) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }

  function handleEarlyAccess() {
    scrollToSection("early-access");
  }

  function handleExplore() {
    scrollToSection("interactive-demo");
  }

  return (
    <div className={styles.page}>
      <Header onEarlyAccess={handleEarlyAccess} />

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

        <SectionDivider />

        <div className={styles.intelligenceSection}>
          <SectionFrame className={styles.marketCoverageFrame}>
            <MarketCoverage />
          </SectionFrame>

          <div className={styles.fullWidthDivider} aria-hidden="true" />

          <SectionFrame>
            <DataSources />
          </SectionFrame>
        </div>

        {/* Pricing */}

        {/* Early access */}
      </main>

      <Footer onEarlyAccess={handleEarlyAccess} />
    </div>
  );
}
