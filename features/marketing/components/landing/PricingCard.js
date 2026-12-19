import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";

import { PRICING_PLANS, PRICING_FEATURES } from "../../data/pricingPlans";

import styles from "../../styles/landing/Pricing.module.css";
import PricingPlanIcon from "./PricingPlanIcon";

export default function PricingCard({ plan, billing, onSelectPlan }) {
  const { t, i18n } = useTranslation();

  const locale = i18n.resolvedLanguage || i18n.language || "en";

  const isAnnual = billing === "annual";

  const price = isAnnual ? plan.annualPrice : plan.monthlyPrice;

  const annualTotal = plan.annualPrice * 12;

  const formatNumber = (value) => new Intl.NumberFormat(locale).format(value);

  const formatCurrency = (value) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(value);

  const includedPlan = PRICING_PLANS.find(
    (item) => item.id === plan.includesPlan,
  );

  const featureLabels = [
    ...(includedPlan
      ? [
          t("Everything in {{plan}}", {
            plan: includedPlan.name,
          }),
        ]
      : []),

    ...plan.highlightedFeatures.map((featureId) => {
      const feature = PRICING_FEATURES[featureId];

      return t(feature.cardLabel || feature.label);
    }),

    t("{{count}} monitored companies", {
      count: plan.limits.monitoredCompanies,
      value: formatNumber(plan.limits.monitoredCompanies),
    }),

    t("{{value}} monitored searches", {
      value: formatNumber(plan.limits.monitoredSearches),
    }),

    t("{{value}} monthly contact credits", {
      value: formatNumber(plan.limits.contactEnrichmentCredits),
    }),
  ];

  return (
    <article
      className={`${styles.card} ${
        plan.recommended ? styles.cardRecommended : ""
      }`}
    >
      <div className={styles.cardHeader}>
        <div className={styles.planHeading}>
          <div className={styles.planIdentity}>
            <PricingPlanIcon plan={plan.id} className={styles.planIcon} />

            <h3 className={styles.planName}>{plan.name}</h3>
          </div>

          {plan.recommended && (
            <span className={styles.recommendedLabel}>{t("Recommended")}</span>
          )}
        </div>

        <p className={styles.planDescription}>{t(plan.description)}</p>

        <div className={styles.priceBlock}>
          <div className={styles.priceRow}>
            <span className={styles.price}>{formatCurrency(price)}</span>

            <span className={styles.pricePeriod}>/{t("mo")}</span>
          </div>

          <p className={styles.billingDetails}>
            {isAnnual
              ? t("{{price}} billed yearly", {
                  price: formatCurrency(annualTotal),
                })
              : t("Billed monthly")}
          </p>

          <p className={styles.userDetails}>
            {t("{{count}} user included", {
              count: plan.limits.users,
            })}
          </p>
        </div>

        <button
          type="button"
          className={`${styles.planButton} ${
            plan.recommended ? styles.planButtonRecommended : ""
          }`}
          onClick={() =>
            onSelectPlan?.({
              plan: plan.id,
              billing,
            })
          }
        >
          {t("Get early access")}
        </button>
      </div>

      <div className={styles.cardFeatures}>
        <p className={styles.featuresHeading}>
          {includedPlan
            ? t("Everything in {{plan}}, plus:", {
                plan: includedPlan.name,
              })
            : t("Get started with:")}
        </p>

        <ul className={styles.featureList}>
          {featureLabels.slice(includedPlan ? 1 : 0).map((label, index) => (
            <li key={index} className={styles.featureItem}>
              <Check
                size={15}
                strokeWidth={1.7}
                className={styles.featureCheck}
                aria-hidden="true"
              />

              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
