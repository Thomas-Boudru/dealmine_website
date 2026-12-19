import { useTranslation } from "react-i18next";

import { hasFinancialValue } from "../../../utils/financials";
import FinancialTooltip from "./FinancialTooltip";

import styles from "../../../styles/demo/CompanyFinancials.module.css";

function getNiceStep(range, targetIntervals = 4) {
  if (!Number.isFinite(range) || range <= 0) return 1;

  const roughStep = range / targetIntervals;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const normalized = roughStep / magnitude;
  const multiplier = [1, 2, 3, 5, 10].find(
    (candidate) => normalized <= candidate,
  );

  return multiplier * magnitude;
}

function getAxisScale(values) {
  const rawMaximum = Math.max(0, ...values);
  const rawMinimum = Math.min(0, ...values);
  const rawRange = rawMaximum - rawMinimum || Math.abs(rawMaximum) || 1;
  const step = getNiceStep(rawRange);
  const maximum = Math.ceil(rawMaximum / step) * step;
  const minimum = Math.floor(rawMinimum / step) * step;
  const safeMaximum = maximum === minimum ? maximum + step : maximum;
  const intervalCount = Math.round((safeMaximum - minimum) / step);

  return {
    maximum: safeMaximum,
    minimum,
    ticks: Array.from(
      { length: intervalCount + 1 },
      (_, index) => safeMaximum - index * step,
    ),
  };
}

export default function FinancialChart({
  points,
  formatValue,
  formatTooltipValue,
  formatAxisValue,
  unitLabel,
}) {
  const { t, i18n } = useTranslation();
  const numericValues = points
    .map((point) => point.value)
    .filter(hasFinancialValue);
  const { maximum, minimum, ticks } = getAxisScale(numericValues);
  const range = maximum - minimum || 1;
  const baseline = ((maximum - 0) / range) * 100;
  const percentage = (value) => ((maximum - value) / range) * 100;
  const formatChange = (change) =>
    new Intl.NumberFormat(i18n.resolvedLanguage || "en", {
      style: "percent",
      maximumFractionDigits: 1,
      signDisplay: "always",
    }).format(change);

  return (
    <div className={styles.chartWrapper}>
      <div className={styles.chart}>
        <div className={styles.yAxis} aria-hidden="true">
          {ticks.map((tick, index) => (
            <span key={`${tick}-${index}`}>{formatAxisValue(tick)}</span>
          ))}
        </div>

        <div className={styles.plot}>
          <div className={styles.gridLines} aria-hidden="true">
            {ticks.map((tick, index) => (
              <span key={`${tick}-${index}`} />
            ))}
            <span
              className={styles.zeroLine}
              style={{ top: `${baseline}%` }}
            />
          </div>

          <div
            className={styles.barGrid}
            style={{ "--chart-columns": points.length }}
          >
            {points.map((point, index) => {
              const isMissing = !hasFinancialValue(point.value);
              const valuePosition = isMissing ? baseline : percentage(point.value);
              const top = Math.min(valuePosition, baseline);
              const height = Math.abs(valuePosition - baseline);
              const isLatest = index === points.length - 1;
              const tooltipDescription = isMissing
                ? t("No value was reported for this period.")
                : point.annualChange !== null &&
                    point.annualChange !== undefined
                  ? t("{{value}} compared with the prior comparable period.", {
                      value: formatChange(point.annualChange),
                    })
                  : point.comparabilityNote
                    ? t("Annual evolution is not calculated because reporting scopes differ.")
                    : null;

              return (
                <div key={point.id} className={styles.barColumn}>
                  <FinancialTooltip
                    className={styles.barTrigger}
                    ariaLabel={`${point.label}: ${
                      isMissing
                        ? t("Not available")
                        : formatTooltipValue(point.value)
                    }`}
                    label={
                      <>
                        {!isMissing && (
                          <span
                            className={styles.barValue}
                            style={{ top: `calc(${top}% - 20px)` }}
                          >
                            {formatValue(point.value)}
                          </span>
                        )}
                        {isMissing ? (
                          <span
                            className={styles.missingBar}
                            style={{ top: `calc(${baseline}% - 12px)` }}
                          >
                            —
                          </span>
                        ) : (
                          <span
                            className={`${styles.bar} ${
                              isLatest ? styles.latestBar : ""
                            }`}
                            style={{
                              top: `${top}%`,
                              height: `${Math.max(height, 1.5)}%`,
                            }}
                          />
                        )}
                      </>
                    }
                    title={point.label}
                    description={`${
                      isMissing
                        ? t("Not available")
                        : formatTooltipValue(point.value)
                    }${tooltipDescription ? ` · ${tooltipDescription}` : ""}`}
                  />
                  <span className={styles.periodLabel}>{point.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className={styles.chartUnit}>{unitLabel}</p>
    </div>
  );
}
