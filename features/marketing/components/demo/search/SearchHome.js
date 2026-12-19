import { Search, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import styles from "../../../styles/demo/SearchDemo.module.css";

export default function SearchHome({
  scenario,
  scenarios,
  onScenarioChange,
  onSubmit,
}) {
  const { t } = useTranslation();

  return (
    <div className={styles.searchHome}>
      <div className={styles.searchContent}>
        <h3>{t("What are you looking for?")}</h3>

        <p className={styles.subtitle}>
          {t("Explore your market. Discover your next opportunity.")}
        </p>

        <form className={styles.searchForm} onSubmit={onSubmit}>
          <Search size={21} strokeWidth={1.6} aria-hidden="true" />

          <input
            className={styles.searchInput}
            value={t(scenario.query)}
            aria-label={t("Search query")}
            readOnly
          />

          <button
            type="submit"
            className={styles.searchButton}
            aria-label={t("Search")}
          >
            <ArrowRight size={20} />
          </button>
        </form>

        <div className={styles.examples}>
          <span className={styles.examplesLabel}>
            {t("Try another example")}
          </span>

          {scenarios
            .filter((item) => item.id !== scenario.id)
            .map((item) => (
              <button
                key={item.id}
                type="button"
                className={styles.example}
                onClick={() => onScenarioChange(item.id)}
              >
                {t(item.query)}
              </button>
            ))}
        </div>

        <p className={styles.demoNote}>{t("Guided product demonstration")}</p>
      </div>
    </div>
  );
}
