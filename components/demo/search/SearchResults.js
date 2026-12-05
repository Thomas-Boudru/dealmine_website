import { ArrowLeft, Search } from "lucide-react";
import { useTranslation } from "react-i18next";

import SearchResultItem from "./SearchResultItem";
import SearchResultDetails from "./SearchResultDetails";

import styles from "../../../styles/demo/SearchResults.module.css";

export default function SearchResults({
  scenario,
  selectedResult,
  mobileDetails,
  onBackToSearch,
  onBackToResults,
  onSelectResult,
  onViewCompany,
}) {
  const { t } = useTranslation();

  return (
    <div className={styles.results}>
      <header className={styles.searchHeader}>
        <button
          type="button"
          className={styles.searchBack}
          onClick={onBackToSearch}
          aria-label={t("Back to search")}
        >
          <ArrowLeft size={20} />
        </button>

        <div className={styles.queryField}>
          <Search size={19} strokeWidth={1.6} aria-hidden="true" />
          <span>{t(scenario.query)}</span>
        </div>
      </header>

      <div className={styles.resultsBody}>
        <section
          className={`${styles.resultPanel} ${
            mobileDetails ? styles.mobileHidden : ""
          }`}
          aria-label={t("Search results")}
        >
          <header className={styles.resultsHeading}>
            <h3>
              {t("{{count}} {{resultType}} found", {
                count: scenario.results.length,
                resultType: t(scenario.resultNoun),
              })}
            </h3>
            <p>{t("Sorted by relevance")}</p>
          </header>

          <div className={styles.resultList}>
            {scenario.results.map((item) => (
              <SearchResultItem
                key={item.id}
                result={item}
                isSelected={selectedResult.id === item.id}
                onSelect={() => onSelectResult(item.id)}
              />
            ))}
          </div>
        </section>

        <div
          className={`${styles.detailPanel} ${
            !mobileDetails ? styles.mobileHidden : ""
          }`}
        >
          <SearchResultDetails
            result={selectedResult}
            matchHeading={scenario.matchHeading}
            onBackToResults={onBackToResults}
            onViewCompany={onViewCompany}
          />
        </div>
      </div>
    </div>
  );
}
