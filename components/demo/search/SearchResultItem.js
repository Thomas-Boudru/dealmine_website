import { ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import CompanyLogo from "./CompanyLogo";

import styles from "../../../styles/demo/SearchResults.module.css";

export default function SearchResultItem({ result, isSelected, onSelect }) {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      className={`${styles.resultItem} ${
        isSelected ? styles.resultItemSelected : ""
      }`}
      aria-pressed={isSelected}
      onClick={onSelect}
    >
      <CompanyLogo result={result} />

      <span className={styles.resultSummary}>
        <strong>{result.name}</strong>
        <span>
          {t(result.location)}
          {result.industry ? ` · ${t(result.industry)}` : ""}
        </span>
        {result.employeeRange && <span>{t(result.employeeRange)}</span>}
        {result.contract?.title && <span>{result.contract.title}</span>}
        {result.relationship?.supplier && (
          <span>
            {t("Supplier")}: {result.relationship.supplier}
          </span>
        )}
      </span>

      {result.score !== null && result.score !== undefined && (
        <span className={styles.resultScore} data-score-tone={result.scoreTone}>
          {result.score}
          <small>/100</small>
        </span>
      )}

      <ChevronRight className={styles.resultChevron} size={16} />
    </button>
  );
}
