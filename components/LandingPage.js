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

        <SectionDivider variant="line" />

        <div className={styles.intelligenceSection}>
          <SectionFrame className={styles.marketCoverageFrame}>
            <MarketCoverage />
          </SectionFrame>

          <SectionDivider />

          <DataSources />

          <SectionDivider />
        </div>

        <SectionFrame className={styles.pricingFrame}>
          <Pricing onSelectPlan={handleEarlyAccess} />
        </SectionFrame>

        <SectionDivider variant="line" />

        {/* FAQ section will be added here */}
      </main>

      <Footer onEarlyAccess={handleEarlyAccess} />
    </div>
  );
}
