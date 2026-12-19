import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, ChevronUp, ArrowLeftRight } from "lucide-react";

import PricingCard from "./PricingCard";
import PricingComparison from "./PricingComparison";
import { useEarlyAccess } from "../../../early-access/EarlyAccessContext";

import { PRICING_PLANS } from "../../data/pricingPlans";

import styles from "../../styles/landing/Pricing.module.css";

export default function Pricing({ onSelectPlan }) {
  const { t } = useTranslation();
  const { openEarlyAccess } = useEarlyAccess();

  const [billing, setBilling] = useState("annual");
  const [showComparison, setShowComparison] = useState(false);
  const [activePlanIndex, setActivePlanIndex] = useState(0);

  const annualDiscount = Math.round(
    Math.max(
      ...PRICING_PLANS.map(
        (plan) => (1 - plan.annualPrice / plan.monthlyPrice) * 100,
      ),
    ),
  );

  const comparisonToggleRef = useRef(null);
  const cardsRef = useRef(null);

  useEffect(() => {
    const slider = cardsRef.current;

    if (!slider) return;

    const mobileQuery = window.matchMedia("(max-width: 900px)");

    let animationFrame = null;

    function updateActivePlan() {
      if (!mobileQuery.matches) return;

      const cards = Array.from(slider.children);

      if (!cards.length) return;

      const sliderRect = slider.getBoundingClientRect();
      const sliderCenter = sliderRect.left + sliderRect.width / 2;

      let closestIndex = 0;
      let closestDistance = Infinity;

      cards.forEach((card, index) => {
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const distance = Math.abs(cardCenter - sliderCenter);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });

      setActivePlanIndex((current) =>
        current === closestIndex ? current : closestIndex,
      );
    }

    function handleScroll() {
      if (animationFrame !== null) return;

      animationFrame = window.requestAnimationFrame(() => {
        updateActivePlan();
        animationFrame = null;
      });
    }

    const resizeObserver = new ResizeObserver(handleScroll);

    resizeObserver.observe(slider);

    slider.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    mobileQuery.addEventListener("change", handleScroll);

    updateActivePlan();

    return () => {
      slider.removeEventListener("scroll", handleScroll);

      mobileQuery.removeEventListener("change", handleScroll);

      resizeObserver.disconnect();

      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }
    };
  }, []);

  function scrollToPlan(index) {
    const slider = cardsRef.current;
    const card = slider?.children[index];

    if (!slider || !card) return;

    const sliderRect = slider.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    const left =
      slider.scrollLeft +
      cardRect.left -
      sliderRect.left -
      (slider.clientWidth - cardRect.width) / 2;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    slider.scrollTo({
      left,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  function handleSelectPlan(selection) {
    const properties = {
      button_location: "pricing",
      plan: selection.plan,
      billing: selection.billing,
    };

    if (onSelectPlan) {
      onSelectPlan(properties);
      return;
    }

    openEarlyAccess(properties);
  }

  function closeComparison() {
    setShowComparison(false);

    comparisonToggleRef.current?.focus({
      preventScroll: true,
    });

    comparisonToggleRef.current?.scrollIntoView({
      behavior: "auto",
      block: "center",
    });
  }

  return (
    <section
      id="pricing"
      className={styles.section}
      aria-labelledby="pricing-title"
    >
      <div className={styles.container}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>{t("Pricing")}</span>

          <h2 id="pricing-title" className={styles.title}>
            {t("Better intelligence. Greater opportunities.")}
          </h2>

          <p className={styles.description}>
            {t("Choose the right level of intelligence for your business.")}
          </p>
        </div>

        <div className={styles.billingControl}>
          <div
            className={styles.billingSwitch}
            role="group"
            aria-label={t("Billing frequency")}
          >
            <button
              type="button"
              className={`${styles.billingOption} ${
                billing === "monthly" ? styles.billingOptionActive : ""
              }`}
              aria-pressed={billing === "monthly"}
              onClick={() => setBilling("monthly")}
            >
              {t("Monthly")}
            </button>

            <button
              type="button"
              className={`${styles.billingOption} ${
                billing === "annual" ? styles.billingOptionActive : ""
              }`}
              aria-pressed={billing === "annual"}
              onClick={() => setBilling("annual")}
            >
              {t("Annual")}
            </button>
          </div>

          <p className={styles.billingSavings}>
            {t("Save {{discount}}% with annual billing", {
              discount: annualDiscount,
            })}
          </p>
        </div>

        <div id="pricing-plans" ref={cardsRef} className={styles.cards}>
          {PRICING_PLANS.map((plan) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              billing={billing}
              onSelectPlan={handleSelectPlan}
            />
          ))}
        </div>

        <div
          className={styles.sliderIndicators}
          role="group"
          aria-label={t("Pricing plans")}
        >
          {PRICING_PLANS.map((plan, index) => (
            <button
              key={plan.id}
              type="button"
              className={`${styles.sliderIndicator} ${
                activePlanIndex === index ? styles.sliderIndicatorActive : ""
              }`}
              aria-label={t("View {{plan}} plan", {
                plan: plan.name,
              })}
              aria-controls="pricing-plans"
              aria-current={activePlanIndex === index ? "true" : undefined}
              onClick={() => scrollToPlan(index)}
            />
          ))}
        </div>

        <p className={styles.capacityNote}>
          {t(
            "Additional users, contact credits and monitoring capacity available on all plans.",
          )}
        </p>

        <div className={styles.comparisonControls}>
          <button
            ref={comparisonToggleRef}
            type="button"
            className={styles.comparisonToggle}
            aria-expanded={showComparison}
            aria-controls="pricing-comparison"
            onClick={() => setShowComparison((current) => !current)}
          >
            {showComparison
              ? t("Hide feature comparison")
              : t("Compare all features")}

            {showComparison ? (
              <ChevronUp size={15} strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <ChevronDown size={15} strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>

          <p className={styles.pricingNote}>{t("All prices exclude VAT.")}</p>

          <p className={styles.pricingNote}>
            {t("Planned features and launch pricing. Subject to change.")}
          </p>
        </div>

        <div id="pricing-comparison" hidden={!showComparison}>
          {showComparison && (
            <div className={styles.comparison}>
              <div className={styles.comparisonSwipeHint}>
                <ArrowLeftRight
                  size={14}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />

                <span>{t("Swipe to compare plans")}</span>
              </div>
              <PricingComparison billing={billing} />

              <button
                type="button"
                className={styles.comparisonToggle}
                onClick={closeComparison}
              >
                {t("Show fewer features")}

                <ChevronUp size={15} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
