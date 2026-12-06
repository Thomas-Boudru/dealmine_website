import { Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import styles from "../../../styles/demo/CompanyTechnologies.module.css";

export default function CompanyContentToolbar({
  countLabel,
  query,
  onQueryChange,
  searchPlaceholder,
  searchLabel,
  filterLabel,
  filters,
  activeFilter,
  onFilterChange,
  trailingContent = null,
}) {
  const { t } = useTranslation();

  return (
    <div className={`${styles.toolbar} ${trailingContent ? styles.toolbarWithTrailing : ""}`}>
      <strong className={styles.resultCount} aria-live="polite">
        {countLabel}
      </strong>

      <div className={styles.searchField}>
        <Search size={17} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={t(searchPlaceholder)}
          aria-label={t(searchLabel)}
        />
        {query && (
          <button type="button" onClick={() => onQueryChange("")} aria-label={t("Clear search")}>
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className={styles.filterDivider} aria-hidden="true" />

      <div className={styles.categoryFilters} aria-label={t(filterLabel)}>
        {filters.map((filter) => {
          const active = activeFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              className={active ? styles.categoryActive : ""}
              aria-pressed={active}
              onClick={() => onFilterChange(filter.id)}
            >
              {t(filter.label)}
            </button>
          );
        })}
      </div>

      {trailingContent && (
        <div className={styles.toolbarTrailing}>{trailingContent}</div>
      )}
    </div>
  );
}
