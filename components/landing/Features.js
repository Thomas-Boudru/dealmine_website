import { useEffect, useRef } from "react";
import Image from "next/image";
import { useTranslation } from "react-i18next";

import {
  Search,
  Zap,
  Target,
  Network,
  Layers,
  Building2,
  Radar,
  Eye,
  Bell,
} from "lucide-react";
import OpportunityDiscoveryPreview from "./features/OpportunityDiscoveryPreview";
import CompanyIntelligencePreview from "./features/CompanyIntelligencePreview";
import MarketMonitoringPreview from "./features/MarketMonitoringPreview";

import styles from "../../styles/landing/Features.module.css";

const FEATURES = [
  {
    id: "discover",
    label: "Opportunity discovery",
    image: "/illustrations/navigation/discover.png",

    title: "Find companies that need what you sell.",

    description:
      "Stop searching through endless company lists. Describe your ideal opportunity in your own words and discover companies with relevant projects, buying signals and business needs.",

    benefit:
      "Understand why each company matches your services and focus your efforts where they matter most.",

    highlights: [
      { icon: Search, label: "AI-powered search" },
      { icon: Zap, label: "Buying signals" },
      { icon: Target, label: "Smart scoring" },
    ],
  },
  {
    id: "explore",
    label: "Company intelligence",
    image: "/illustrations/navigation/explore.png",

    title: "Uncover the intelligence behind every company.",

    description:
      "Go beyond basic company information. Explore existing suppliers, technologies, strategic projects and business relationships to understand how your target accounts operate.",

    benefit:
      "Discover who your competitors work with and approach potential customers with the right context.",

    highlights: [
      { icon: Network, label: "Business relationships" },
      { icon: Layers, label: "Technologies" },
      { icon: Building2, label: "Company insights" },
    ],
  },
  {
    id: "monitor",
    label: "Market monitoring",
    image: "/illustrations/navigation/monitor.png",

    title: "Be in the right place at the right time.",

    description:
      "Keep an eye on your target accounts, competitors and market developments without spending hours researching them manually.",

    benefit:
      "Get notified about new tenders, strategic investments, recruitment signals and upcoming contract renewals relevant to your business.",

    highlights: [
      { icon: Radar, label: "Market signals" },
      { icon: Eye, label: "Competitor tracking" },
      { icon: Bell, label: "Personalized alerts" },
    ],
  },
];

export default function Features() {
  const { t } = useTranslation();
  const stackRef = useRef(null);

  useEffect(() => {
    const stack = stackRef.current;

    if (!stack) return;

    const cards = Array.from(stack.querySelectorAll("[data-feature-card]"));

    if (!cards.length) return;

    const mediaQuery = window.matchMedia(
      "(min-width: 1025px) and (prefers-reduced-motion: no-preference)",
    );

    let frameId = null;

    const resetCards = () => {
      cards.forEach((card) => {
        card.style.setProperty("--card-scale", "1");
        card.style.setProperty("--card-rotation", "0deg");
      });
    };

    const updateCards = () => {
      frameId = null;

      if (!mediaQuery.matches) {
        resetCards();
        return;
      }

      const stickyTop = parseFloat(getComputedStyle(cards[0]).top) || 100;

      const positions = cards.map((card) => card.getBoundingClientRect().top);

      cards.forEach((card, index) => {
        const nextCard = cards[index + 1];

        if (!nextCard) return;

        const nextTop = positions[index + 1];

        const progress = Math.min(
          1,
          Math.max(0, 1 - (nextTop - stickyTop - 14) / 280),
        );

        const rotation = index % 2 === 0 ? -1.5 : 1.2;

        card.style.setProperty("--card-scale", String(1 - progress * 0.035));

        card.style.setProperty("--card-rotation", `${rotation * progress}deg`);
      });
    };

    const requestUpdate = () => {
      if (frameId !== null) return;

      frameId = window.requestAnimationFrame(updateCards);
    };

    window.addEventListener("scroll", requestUpdate, {
      passive: true,
    });

    window.addEventListener("resize", requestUpdate);

    mediaQuery.addEventListener("change", requestUpdate);

    requestUpdate();

    return () => {
      window.removeEventListener("scroll", requestUpdate);

      window.removeEventListener("resize", requestUpdate);

      mediaQuery.removeEventListener("change", requestUpdate);

      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }

      resetCards();
    };
  }, []);

  return (
    <section id="features" className={styles.features}>
      <div className={styles.heading}>
        <h2 className={styles.title}>
          {t("Discover more. Know more. Stay ahead.")}
        </h2>

        <p className={styles.subtitle}>
          {t("Turn market intelligence into your next business opportunity.")}
        </p>
      </div>

      <div ref={stackRef} className={styles.stack}>
        {FEATURES.map((feature, index) => (
          <article
            key={feature.id}
            id={feature.id}
            data-feature-card
            className={styles.card}
            style={{ "--card-index": index }}
          >
            <div className={styles.cardInner}>
              <div className={styles.cardContent}>
                <div className={styles.featureHeader}>
                  <Image
                    src={feature.image}
                    alt=""
                    width={76}
                    height={76}
                    className={styles.featureIcon}
                  />

                  <span className={styles.featureLabel}>
                    {String(index + 1).padStart(2, "0")}

                    <span className={styles.labelDash}>—</span>

                    {t(feature.label)}
                  </span>
                </div>

                <h3 className={styles.cardTitle}>{t(feature.title)}</h3>

                <div className={styles.cardDescription}>
                  <p>{t(feature.description)}</p>

                  <p>{t(feature.benefit)}</p>
                </div>

                <div className={styles.highlights}>
                  {feature.highlights.map(({ icon: Icon, label }) => (
                    <div key={label} className={styles.highlight}>
                      <Icon size={18} strokeWidth={1.7} />

                      <span>{t(label)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${styles.visual} ${styles[feature.id]}`}>
                {feature.id === "discover" ? (
                  <OpportunityDiscoveryPreview />
                ) : feature.id === "explore" ? (
                  <CompanyIntelligencePreview />
                ) : feature.id === "monitor" ? (
                  <MarketMonitoringPreview />
                ) : (
                  <div className={styles.previewPlaceholder}>
                    <span>{t(feature.label)}</span>

                    <small>{t("Product preview")}</small>
                  </div>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
