import { useTranslation } from "react-i18next";

import { hasFinancialValue } from "../../../utils/financials";
import FinancialTooltip from "./FinancialTooltip";

import styles from "../../../styles/demo/CompanyFinancials.module.css";

const RATIO_DEFINITIONS = [
  {
    id: "equityRatio",
    label: "Equity ratio",
    column: "left",
    format: "percent",
    description: "Shows how much of the asset base is financed by equity.",
    formula: "Formula: equity divided by total assets.",
    interpretation:
      "Use with industry structure, capital intensity and the company’s history.",
  },
  {
    id: "currentRatio",
    label: "Current ratio",
    column: "left",
    format: "decimal",
    description: "Compares current assets with obligations due in the short term.",
    formula: "Formula: current assets divided by current liabilities.",
    interpretation:
      "Working-capital needs differ substantially across business models.",
  },
  {
    id: "quickRatio",
    label: "Quick ratio",
    column: "left",
    format: "decimal",
    description: "Measures short-term coverage after excluding inventory.",
    formula:
      "Formula: current assets minus inventory, divided by current liabilities.",
    interpretation:
      "Interpret in light of inventory turnover and access to liquidity.",
  },
  {
    id: "operatingMargin",
    label: "Operating margin",
    column: "right",
    format: "percent",
    description: "Shows operating profit generated for each unit of revenue.",
    formula: "Formula: operating profit divided by revenue.",
    interpretation:
      "Compare primarily with the company’s history and similar businesses.",
  },
  {
    id: "netMargin",
    label: "Net profit margin",
    column: "right",
    format: "percent",
    description: "Shows net profit attributable to each unit of revenue.",
    formula: "Formula: net profit divided by revenue.",
    interpretation:
      "One-off items and reporting scope can materially affect this measure.",
  },
  {
    id: "netDebtEbitda",
    label: "Net debt / EBITDA",
    column: "right",
    format: "multiple",
    description: "Compares net financial debt with operating cash earnings.",
    formula: "Formula: net financial debt divided by EBITDA.",
    interpretation:
      "Unavailable because net financial debt is not included in the dataset.",
  },
];

export default function FinancialRatios({ ratios }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "en";
  const ratioMap = new Map((ratios || []).map((ratio) => [ratio.id, ratio]));
  const formatValue = (definition) => {
    const value = ratioMap.get(definition.id)?.value;

    if (!hasFinancialValue(value)) return "—";
    if (definition.format === "percent") {
      return new Intl.NumberFormat(locale, {
        style: "percent",
        maximumFractionDigits: 1,
      }).format(value);
    }

    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <section className={styles.ratiosSection}>
      <h3>{t("Key financial ratios")}</h3>

      <div className={styles.ratioColumns}>
        {["left", "right"].map((column) => (
          <dl key={column} className={styles.ratioList}>
            {RATIO_DEFINITIONS.filter(
              (definition) => definition.column === column,
            ).map((definition) => (
              <div key={definition.id}>
                <dt>
                  <FinancialTooltip
                    className={styles.indicatorLabel}
                    label={t(definition.label)}
                    title={t(definition.label)}
                    description={t(definition.description)}
                    formula={t(definition.formula)}
                    interpretation={t(definition.interpretation)}
                  />
                </dt>
                <dd>{formatValue(definition)}</dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
    </section>
  );
}
