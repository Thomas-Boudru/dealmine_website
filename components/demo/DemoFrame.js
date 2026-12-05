import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Search, Building2, Network, Zap, Radar } from "lucide-react";
import SearchDemo from "./search/SearchDemo";
import styles from "../../styles/demo/DemoFrame.module.css";

const TABS = [
  {
    id: "search",
    label: "AI Search",
    icon: Search,
  },
  {
    id: "company",
    label: "Company intelligence",
    icon: Building2,
  },
  {
    id: "relationships",
    label: "Relationships",
    icon: Network,
  },
  {
    id: "signals",
    label: "Buying signals",
    icon: Zap,
  },
  {
    id: "monitoring",
    label: "Monitoring",
    icon: Radar,
  },
];

export default function DemoFrame() {
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState("search");

  const tabsRef = useRef(null);

  const currentTab = TABS.find((tab) => tab.id === activeTab);

  const ActiveIcon = currentTab.icon;

  function handleTabChange(tabId, event) {
    setActiveTab(tabId);

    const container = tabsRef.current;
    const button = event.currentTarget;

    if (!container) return;

    const containerRect = container.getBoundingClientRect();

    const buttonRect = button.getBoundingClientRect();

    const targetScroll =
      container.scrollLeft +
      buttonRect.left -
      containerRect.left -
      (container.clientWidth - button.clientWidth) / 2;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    container.scrollTo({
      left: targetScroll,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <div className={styles.frame}>
      <div
        ref={tabsRef}
        className={styles.tabs}
        role="group"
        aria-label={t("Product demonstration")}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={isActive}
              aria-controls="demo-workspace"
              className={`${styles.tab} ${isActive ? styles.activeTab : ""}`}
              onClick={(event) => handleTabChange(tab.id, event)}
            >
              <Icon size={17} strokeWidth={1.7} aria-hidden="true" />

              <span>{t(tab.label)}</span>
            </button>
          );
        })}
      </div>

      <div
        id="demo-workspace"
        className={styles.workspace}
        role="region"
        aria-label={t(currentTab.label)}
      >
        {activeTab === "search" ? (
          <SearchDemo />
        ) : (
          <div className={styles.placeholder}>
            <div className={styles.placeholderIcon}>
              <ActiveIcon size={28} strokeWidth={1.5} />
            </div>

            <h3>{t(currentTab.label)}</h3>

            <p>{t("Interactive product preview")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
