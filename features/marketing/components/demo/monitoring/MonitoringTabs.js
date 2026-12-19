import { useRef } from "react";
import { useTranslation } from "react-i18next";

import styles from "../../../styles/demo/MonitoringDemo.module.css";

export const MONITORING_TABS = [
  { id: "activity", label: "Activity" },
  { id: "searches", label: "Monitored searches" },
  { id: "lists", label: "Company lists" },
];

export default function MonitoringTabs({ activeTab, onChange }) {
  const { t } = useTranslation();
  const refs = useRef([]);

  function handleKeyDown(event, index) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % MONITORING_TABS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + MONITORING_TABS.length) % MONITORING_TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = MONITORING_TABS.length - 1;
    else return;
    event.preventDefault();
    onChange(MONITORING_TABS[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div className={styles.tabs} role="tablist" aria-label={t("Monitoring sections")}>
      {MONITORING_TABS.map((tab, index) => {
        const selected = activeTab === tab.id;
        return (
          <button
            ref={(node) => { refs.current[index] = node; }}
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`monitoring-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            className={selected ? styles.tabActive : ""}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {t(tab.label)}
          </button>
        );
      })}
    </div>
  );
}
