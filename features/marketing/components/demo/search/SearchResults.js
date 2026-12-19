import { useTranslation } from "react-i18next";

import DemoSearchToolbar from "../common/DemoSearchToolbar";
import MonitorSearchDialog from "./MonitorSearchDialog";
import { Radar } from "lucide-react";
import { useState } from "react";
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
  existingMonitor,
  onCreateMonitor,
  onOpenMonitoring,
}) {
  const { t } = useTranslation();
  const [monitorDialogOpen, setMonitorDialogOpen] = useState(false);

  return (
    <div className={styles.results}>
      <DemoSearchToolbar
        text={t(scenario.query)}
        onBack={onBackToSearch}
        backLabel={t("Back to search")}
      />

      <div className={styles.resultsBody}>
        <section
          className={`${styles.resultPanel} ${
            mobileDetails ? styles.mobileHidden : ""
          }`}
          aria-label={t("Search results")}
        >
          <header className={styles.resultsHeading}>
            <div>
              <h3>
                {t("{{count}} {{resultType}} found", {
                  count: scenario.results.length,
                  resultType: t(scenario.resultNoun),
                })}
              </h3>
              <p>{t("Sorted by relevance")}</p>
            </div>
            <button type="button" className={styles.monitorAction} onClick={existingMonitor ? onOpenMonitoring : () => setMonitorDialogOpen(true)}>
              <Radar size={15} aria-hidden="true" />
              {t(existingMonitor ? "Manage monitor" : "Monitor search")}
            </button>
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

      {monitorDialogOpen && (
        <MonitorSearchDialog
          scenario={scenario}
          onClose={() => setMonitorDialogOpen(false)}
          onCreate={(configuration) => {
            onCreateMonitor(configuration);
            setMonitorDialogOpen(false);
          }}
        />
      )}
    </div>
  );
}
