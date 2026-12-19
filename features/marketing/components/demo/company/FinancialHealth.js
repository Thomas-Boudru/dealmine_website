import { useTranslation } from "react-i18next";

import {
  clampScore,
  getFinancialHealthTone,
  hasFinancialValue,
} from "../../../utils/financials";
import FinancialTooltip from "./FinancialTooltip";

import styles from "../../../styles/demo/CompanyFinancials.module.css";

const COMPONENTS = {
  solvency: {
    label: "Solvency",
    description: "Measures the proportion of assets financed by equity.",
    formula: "Formula: equity divided by total assets.",
    interpretation:
      "Higher equity financing generally provides a larger buffer, but appropriate levels vary by industry.",
  },
  liquidity: {
    label: "Liquidity",
    description: "Assesses the ability to cover short-term obligations with current assets.",
    formula: "Formula: current assets divided by current liabilities.",
    interpretation:
      "Interpret alongside working-capital cycles and the company’s operating model.",
  },
  profitability: {
    label: "Profitability",
    description: "Uses operating margin to assess operating earnings relative to revenue.",
    formula: "Formula: operating profit divided by revenue.",
    interpretation:
      "Margins are most useful when compared with the company’s history and relevant peers.",
  },
  debtRepaymentCapacity: {
    label: "Debt repayment capacity",
    description: "Would assess financial debt relative to operating cash earnings.",
    formula: "Formula: net financial debt divided by EBITDA.",
    interpretation:
      "This component is unavailable because net financial debt is not present in the dataset.",
  },
  financialEvolution: {
    label: "Financial evolution",
    description: "Uses the explicitly reported comparable revenue evolution.",
    formula: "Formula: comparable year-over-year revenue change.",
    interpretation:
      "A single year’s movement should be interpreted in its reporting and market context.",
  },
};

export default function FinancialHealth({ health }) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || "en";
  const tone = getFinancialHealthTone(health?.score);
  const translatedHealth = health?.translations?.[language];
  const status = translatedHealth?.label || t(health?.label || "Insufficient data");
  const coverage = hasFinancialValue(health?.coverage)
    ? new Intl.NumberFormat(language, {
        style: "percent",
        maximumFractionDigits: 0,
      }).format(health.coverage)
    : null;
  const methodologyDescription = translatedHealth?.note || health?.note;

  return (
    <section className={styles.healthSection} data-health-tone={tone}>
      <h3>{t("Financial health")}</h3>

      <div className={styles.healthSummary}>
        <strong>
          {hasFinancialValue(health?.score)
            ? Math.round(health.score)
            : t("N/A")}
        </strong>
        {hasFinancialValue(health?.score) && <span>/100</span>}
        <em>{status}</em>
      </div>

      <p className={styles.healthMeta}>
        {health?.methodologyVersion?.includes("preliminary") &&
          t("Preliminary")}
        {health?.methodologyVersion?.includes("preliminary") && coverage
          ? " · "
          : ""}
        {coverage && t("{{coverage}} data coverage", { coverage })}
      </p>

      <div className={styles.healthComponents}>
        {(health?.components || []).map((component) => {
          const definition = COMPONENTS[component.id];
          const componentTone = getFinancialHealthTone(component.score);
          const score = hasFinancialValue(component.score)
            ? Math.round(component.score)
            : null;

          if (!definition) return null;

          return (
            <div
              key={component.id}
              className={styles.healthComponent}
              data-health-tone={componentTone}
            >
              <FinancialTooltip
                className={styles.indicatorLabel}
                label={t(definition.label)}
                title={t(definition.label)}
                description={t(definition.description)}
                formula={t(definition.formula)}
                interpretation={t(definition.interpretation)}
              />
              <span className={styles.healthTrack} aria-hidden="true">
                {score !== null && (
                  <span style={{ width: `${clampScore(score)}%` }} />
                )}
              </span>
              <span className={styles.componentScore}>
                {score !== null ? `${score}/100` : t("N/A")}
              </span>
            </div>
          );
        })}
      </div>

      <FinancialTooltip
        className={styles.methodologyButton}
        label={t("View methodology")}
        title={t("Preliminary financial health methodology")}
        description={t(
          "The score combines solvency, liquidity, profitability, debt repayment capacity and financial evolution using the weights stored in the company dataset.",
        )}
        formula={t(
          "Available weighted component scores are normalized to 100%. Missing components are excluded rather than treated as zero.",
        )}
        interpretation={
          methodologyDescription ||
          t(
            "This internal score is informational and is not a credit rating or a probability of default.",
          )
        }
      />
    </section>
  );
}
