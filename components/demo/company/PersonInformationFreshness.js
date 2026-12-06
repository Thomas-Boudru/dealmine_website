import { CalendarDays, Info, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";

import styles from "../../../styles/demo/CompanyPeople.module.css";

export default function PersonInformationFreshness({ freshness, formatDate, onRefresh }) {
  const { t } = useTranslation();
  const label = freshness.date
    ? `${t(freshness.label)}: ${formatDate(freshness.date)}`
    : t(freshness.label);

  return (
    <div className={styles.freshnessRow}>
      <span className={styles.freshnessLabel}>
        <CalendarDays size={16} aria-hidden="true" />
        <span>{label}</span>
        {freshness.explanation && (
          <span
            className={styles.infoTooltip}
            tabIndex={0}
            title={t(freshness.explanation)}
            aria-label={t(freshness.explanation)}
          >
            <Info size={14} aria-hidden="true" />
          </span>
        )}
      </span>
      <button type="button" onClick={onRefresh}>
        <RefreshCw size={15} aria-hidden="true" />
        {t("Refresh information")}
      </button>
    </div>
  );
}
