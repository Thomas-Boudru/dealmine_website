import { TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";

import { getFinancialHealthTone } from "../../../utils/financials";
import styles from "../../../styles/demo/CompanyDemo.module.css";

function hasValue(value) {
  return value !== null && value !== undefined;
}

export default function CompanyMetrics({ financials }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "en";
  const compactCurrency = (metric) =>
    hasValue(metric?.amount)
      ? new Intl.NumberFormat(locale, {
          style: "currency",
          currency: metric.currency,
          notation: "compact",
          maximumFractionDigits: 1,
        }).format(metric.amount)
      : t("Not available");
  const number = (value) =>
    hasValue(value)
      ? new Intl.NumberFormat(locale).format(value)
      : t("Not available");
  const reportingPeriod = (metric) =>
    metric?.period
      ? metric.periodType === "fiscal-year"
        ? t("FY {{year}}", { year: metric.period })
        : metric.period
      : null;
  const revenueChange = financials.revenue?.yearOverYearChange;
  const healthScore = financials.health?.score;
  const hasHealthScore = hasValue(healthScore);

  return (
    <section className={styles.metrics} aria-label={t("Key metrics")}>
      <article className={styles.metric}>
        <span className={styles.metricLabel}>{t("Revenue")}</span>
        <div className={styles.metricValueRow}>
          <strong>{compactCurrency(financials.revenue)}</strong>
          {hasValue(revenueChange) && (
            <span className={styles.growthBadge}>
              <TrendingUp size={14} aria-hidden="true" />
              {new Intl.NumberFormat(locale, {
                style: "percent",
                maximumFractionDigits: 1,
                signDisplay: "always",
              }).format(revenueChange)} {t("YoY")}
            </span>
          )}
        </div>
        {reportingPeriod(financials.revenue) && (
          <small>{reportingPeriod(financials.revenue)}</small>
        )}
      </article>

      <article className={styles.metric}>
        <span className={styles.metricLabel}>{t("Employees")}</span>
        <div className={styles.metricValueRow}>
          <strong>{number(financials.employees?.value)}</strong>
        </div>
        {reportingPeriod(financials.employees) && (
          <small>{reportingPeriod(financials.employees)}</small>
        )}
      </article>

      <article className={styles.metric}>
        <span className={styles.metricLabel}>{t("Net profit")}</span>
        <div className={styles.metricValueRow}>
          <strong>{compactCurrency(financials.netProfit)}</strong>
        </div>
        {reportingPeriod(financials.netProfit) && (
          <small>{reportingPeriod(financials.netProfit)}</small>
        )}
      </article>

      <article className={styles.metric}>
        <span className={styles.metricLabel}>{t("Financial health")}</span>
        <div
          className={`${styles.metricValueRow} ${
            hasHealthScore ? styles.healthValue : ""
          }`}
          data-health-tone={
            hasHealthScore ? getFinancialHealthTone(healthScore) : undefined
          }
        >
          <strong>
            {hasHealthScore ? number(healthScore) : t("Not rated")}
          </strong>
          {hasHealthScore && <span>/100</span>}
          {hasHealthScore && financials.health?.label && (
            <span className={styles.healthBadge}>
              {t(financials.health.label)}
            </span>
          )}
        </div>
      </article>
    </section>
  );
}
