import { useMemo, useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";

import { hasFinancialValue } from "../../../utils/financials";
import FinancialChart from "./FinancialChart";

import styles from "../../../styles/demo/CompanyFinancials.module.css";

function getHistoryPoints(history, field, currentMetric) {
  return history.map((entry) => ({
    id: `${field}-${entry.period}`,
    label: entry.period,
    value: entry[field],
    comparabilityNote: entry.comparabilityNote || null,
    annualChange:
      entry.period === currentMetric?.period
        ? currentMetric?.yearOverYearChange ?? null
        : null,
  }));
}

export default function FinancialEvolution({ financials }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "en";
  const [selectedMetricId, setSelectedMetricId] = useState("revenue");
  const formatDate = (date) =>
    new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));

  const metrics = useMemo(() => {
    const currencyMetrics = [
      {
        id: "revenue",
        label: "Revenue",
        current: financials.revenue?.amount,
        currency: financials.revenue?.currency,
        period: financials.revenue?.period,
        annualChange: financials.revenue?.yearOverYearChange,
        comparable: Boolean(financials.revenue?.comparisonScope),
        points: getHistoryPoints(
          financials.history || [],
          "revenue",
          financials.revenue,
        ),
      },
      {
        id: "ebitda",
        label: "EBITDA",
        current: financials.additionalMetrics?.ebitda?.amount,
        currency: financials.additionalMetrics?.ebitda?.currency,
        period: financials.additionalMetrics?.ebitda?.period,
        annualChange: null,
        comparable: false,
        points: getHistoryPoints(financials.history || [], "ebitda", null),
      },
      {
        id: "netProfit",
        label: "Net profit",
        current: financials.netProfit?.amount,
        currency: financials.netProfit?.currency,
        period: financials.netProfit?.period,
        annualChange: financials.netProfit?.yearOverYearChange,
        comparable: false,
        points: getHistoryPoints(
          financials.history || [],
          "netProfit",
          financials.netProfit,
        ),
      },
    ];
    const employeeMetric = {
      id: "employees",
      label: "Employees",
      current: financials.employees?.value,
      period: financials.employees?.period,
      annualChange: null,
      comparable: false,
      points: getHistoryPoints(
        financials.history || [],
        "employees",
        financials.employees,
      ),
    };
    const equityPoints = [...(financials.balanceSheet || [])]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((entry) => ({
        id: `equity-${entry.date}`,
        label: entry.date.slice(0, 4),
        value: entry.equity,
        comparabilityNote: null,
        annualChange: null,
      }));
    const latestEquity = [...(financials.balanceSheet || [])].sort((a, b) =>
      b.date.localeCompare(a.date),
    )[0];

    return [
      ...currencyMetrics,
      employeeMetric,
      ...(equityPoints.length > 1
        ? [
            {
              id: "equity",
              label: "Equity",
              current: latestEquity?.equity,
              currency: latestEquity?.currency,
              period: latestEquity?.date,
              isDatePeriod: true,
              annualChange: null,
              comparable: false,
              points: equityPoints,
            },
          ]
        : []),
    ].filter(
      (metric) =>
        hasFinancialValue(metric.current) &&
        metric.points.some((point) => hasFinancialValue(point.value)),
    );
  }, [financials]);

  const selectedMetric =
    metrics.find((metric) => metric.id === selectedMetricId) || metrics[0];
  const isCurrency = Boolean(selectedMetric.currency);
  const formatValue = (value, maximumFractionDigits = 1) =>
    new Intl.NumberFormat(locale, {
      ...(isCurrency
        ? { style: "currency", currency: selectedMetric.currency }
        : {}),
      notation: "compact",
      maximumFractionDigits,
    }).format(value);
  const formatTooltipValue = (value) =>
    new Intl.NumberFormat(locale, {
      ...(isCurrency
        ? { style: "currency", currency: selectedMetric.currency }
        : {}),
      maximumFractionDigits: 0,
    }).format(value);
  const formatAxisValue = (value) =>
    new Intl.NumberFormat(locale, {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  const formatPercent = (value) =>
    new Intl.NumberFormat(locale, {
      style: "percent",
      maximumFractionDigits: 1,
      signDisplay: "always",
    }).format(value);
  const periodLabel = selectedMetric.isDatePeriod
    ? t("As of {{date}}", { date: formatDate(selectedMetric.period) })
    : t("FY {{year}}", { year: selectedMetric.period });
  const change = selectedMetric.annualChange;
  const ChangeIcon = change < 0 ? TrendingDown : TrendingUp;
  const hasScopeDifference = selectedMetric.points.some(
    (point) => point.comparabilityNote,
  );

  return (
    <section className={styles.evolutionSection}>
      <header className={styles.evolutionHeader}>
        <h3>{t("Financial evolution")}</h3>

        <div className={styles.metricSelector} role="group" aria-label={t("Financial metric")}>
          {metrics.map((metric) => (
            <button
              key={metric.id}
              type="button"
              aria-pressed={selectedMetric.id === metric.id}
              onClick={() => setSelectedMetricId(metric.id)}
            >
              {t(metric.label)}
            </button>
          ))}
        </div>

        <label className={styles.metricSelectLabel}>
          <span>{t("Financial metric")}</span>
          <select
            value={selectedMetric.id}
            onChange={(event) => setSelectedMetricId(event.target.value)}
          >
            {metrics.map((metric) => (
              <option key={metric.id} value={metric.id}>
                {t(metric.label)}
              </option>
            ))}
          </select>
        </label>
      </header>

      <div className={styles.currentMetric}>
        <p>
          {t(selectedMetric.label)} · {periodLabel}
        </p>
        <div>
          <strong>{formatValue(selectedMetric.current, 1)}</strong>
          {change !== null && change !== undefined && (
            <span data-change-tone={change < 0 ? "negative" : "positive"}>
              <ChangeIcon size={15} aria-hidden="true" />
              {selectedMetric.comparable
                ? t("{{value}} comparable YoY", {
                    value: formatPercent(change),
                  })
                : t("{{value}} YoY", { value: formatPercent(change) })}
            </span>
          )}
        </div>
      </div>

      <FinancialChart
        points={selectedMetric.points}
        formatValue={(value) => formatValue(value, 2)}
        formatTooltipValue={formatTooltipValue}
        formatAxisValue={formatAxisValue}
        unitLabel={
          isCurrency
            ? t("Reported group scope · Values in {{currency}}", {
                currency: selectedMetric.currency,
              })
            : t("Reported group headcount")
        }
      />

      {hasScopeDifference && (
        <p className={styles.comparabilityNote}>
          {t(
            "Historical reporting perimeters differ. Comparable growth is shown only when explicitly provided by the source.",
          )}
        </p>
      )}
    </section>
  );
}
