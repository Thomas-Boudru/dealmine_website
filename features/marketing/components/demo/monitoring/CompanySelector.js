import { Search } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { normalizeSearchValue } from "../../../utils/companyTechnologies";
import CompanyLogo from "../search/CompanyLogo";
import styles from "../../../styles/demo/MonitoringDemo.module.css";

export default function CompanySelector({
  companies,
  selectedIds,
  lockedIds = [],
  onChange,
  optional = false,
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const locked = new Set(lockedIds);
  const selected = new Set(selectedIds);
  const normalizedQuery = normalizeSearchValue(query);
  const visibleCompanies = companies.filter((company) =>
    normalizeSearchValue([
      company.name,
      company.industry,
      company.location,
    ].filter(Boolean).join(" ")).includes(normalizedQuery),
  );

  function toggleCompany(companyId, checked) {
    if (locked.has(companyId)) return;
    const next = checked
      ? [...new Set([...selectedIds, companyId])]
      : selectedIds.filter((id) => id !== companyId);
    onChange(next);
  }

  return (
    <section className={styles.companySelector}>
      <div className={styles.selectorHeading}>
        <strong>{t(optional ? "Companies (optional)" : "Companies")}</strong>
        <span>{t(selectedIds.length === 1 ? "{{count}} company selected" : "{{count}} companies selected", { count: selectedIds.length })}</span>
      </div>

      <label className={`${styles.searchField} ${styles.selectorSearch}`}>
        <Search size={15} aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("Search companies...")}
          aria-label={t("Search companies")}
        />
      </label>

      <div className={styles.companySelectionList}>
        {visibleCompanies.map((company) => {
          const isLocked = locked.has(company.id);
          const isSelected = isLocked || selected.has(company.id);
          return (
            <label
              className={`${styles.companySelectionRow} ${isSelected ? styles.companySelectionRowSelected : ""}`}
              key={company.id}
            >
              <input
                type="checkbox"
                checked={isSelected}
                disabled={isLocked}
                onChange={(event) => toggleCompany(company.id, event.target.checked)}
              />
              <CompanyLogo result={company} size="selector" alt="" />
              <span className={styles.companySelectionCopy}>
                <strong>{company.name}</strong>
                <small>{t(company.industry || company.location || "Not available")}</small>
              </span>
              {isLocked && <em>{t("Already in this list")}</em>}
            </label>
          );
        })}
        {visibleCompanies.length === 0 && <p className={styles.selectorEmpty}>{t("No companies match your search.")}</p>}
      </div>
    </section>
  );
}
