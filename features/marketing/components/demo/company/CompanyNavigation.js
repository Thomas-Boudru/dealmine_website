import { useRef } from "react";
import { useTranslation } from "react-i18next";

import styles from "../../../styles/demo/CompanyDemo.module.css";

export const COMPANY_TABS = [
  { id: "overview", label: "Overview" },
  { id: "financials", label: "Financials" },
  { id: "technologies", label: "Technologies" },
  { id: "relationships", label: "Relationships" },
  { id: "contracts", label: "Contracts & projects" },
  { id: "signals", label: "Signals" },
  { id: "people", label: "People" },
];

export default function CompanyNavigation({ activeTab, onTabChange }) {
  const { t } = useTranslation();
  const tabRefs = useRef([]);

  function activateTab(index) {
    const tab = COMPANY_TABS[index];
    onTabChange(tab.id);
    tabRefs.current[index]?.focus();
    tabRefs.current[index]?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  function handleKeyDown(event, index) {
    let nextIndex = index;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % COMPANY_TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + COMPANY_TABS.length) % COMPANY_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = COMPANY_TABS.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    activateTab(nextIndex);
  }

  return (
    <div
      className={styles.companyNavigation}
      role="tablist"
      aria-label={t("Company profile sections")}
    >
      {COMPANY_TABS.map((tab, index) => {
        const selected = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`company-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={`company-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            className={`${styles.companyTab} ${selected ? styles.companyTabActive : ""}`}
            onClick={() => onTabChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {t(tab.label)}
          </button>
        );
      })}
    </div>
  );
}
