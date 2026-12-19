import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { Check, Minus } from "lucide-react";

import {
  PRICING_PLANS,
  PRICING_FEATURE_GROUPS,
  getPricingFeatureValue,
} from "../../data/pricingPlans";

import styles from "../../styles/landing/Pricing.module.css";

export default function PricingComparison({ billing }) {
  const { t, i18n } = useTranslation();

  const locale = i18n.resolvedLanguage || i18n.language || "en";

  const numberFormatter = new Intl.NumberFormat(locale);

  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });

  function renderFeatureValue(value, feature) {
    if (value === true) {
      return (
        <Check
          size={17}
          strokeWidth={1.8}
          className={styles.comparisonCheck}
          role="img"
          aria-label={t("Included")}
        />
      );
    }

    if (value === false) {
      return (
        <Minus
          size={15}
          strokeWidth={1.5}
          className={styles.comparisonUnavailable}
          role="img"
          aria-label={t("Not included")}
        />
      );
    }

    if (feature.format === "monthlyCurrency") {
      return t("{{price}}/mo", {
        price: currencyFormatter.format(value),
      });
    }

    return numberFormatter.format(value);
  }

  return (
    <div
      className={styles.comparisonScroll}
      role="region"
      aria-label={t("Feature comparison")}
      tabIndex={0}
    >
      <table className={styles.comparisonTable}>
        <caption className={styles.srOnly}>{t("Feature comparison")}</caption>

        <thead>
          <tr>
            <th scope="col">{t("Features")}</th>

            {PRICING_PLANS.map((plan) => (
              <th key={plan.id} scope="col">
                <span className={styles.comparisonPlanName}>{plan.name}</span>

                <span className={styles.comparisonPrice}>
                  {currencyFormatter.format(
                    billing === "annual" ? plan.annualPrice : plan.monthlyPrice,
                  )}
                  <small>/{t("mo")}</small>
                </span>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {PRICING_FEATURE_GROUPS.map((group) => (
            <Fragment key={group.id}>
              <tr className={styles.categoryRow}>
                <th colSpan={4}>{t(group.title)}</th>
              </tr>

              {group.features.map((feature) => (
                <tr key={feature.id}>
                  <th scope="row">{t(feature.label)}</th>

                  {PRICING_PLANS.map((plan) => (
                    <td key={plan.id}>
                      {renderFeatureValue(
                        getPricingFeatureValue(plan, feature),
                        feature,
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
