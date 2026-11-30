import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Search, Building2, Network, Zap, Radar } from "lucide-react";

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

  const currentTab = TABS.find((tab) => tab.id === activeTab);

  const ActiveIcon = currentTab.icon;

  return (
    <div className={styles.frame}>
      <div className={styles.toolbar}>
        <div className={styles.windowControls} aria-hidden="true">
          <span className={styles.redDot} />
          <span className={styles.yellowDot} />
          <span className={styles.greenDot} />
        </div>

        <div
          className={styles.tabs}
          role="group"
          aria-label={t("Product demonstration")}
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={activeTab === tab.id}
                className={`${styles.tab} ${
                  activeTab === tab.id ? styles.activeTab : ""
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={17} strokeWidth={1.8} />

                <span>{t(tab.label)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.appHeader}>
        <div className={styles.appBrand}>
          <img src="/logo/logo.png" alt="" className={styles.appLogo} />

          <span className={styles.appName}>dealmine</span>
        </div>

        <span className={styles.separator} />

        <span className={styles.currentPage}>{t(currentTab.label)}</span>
      </div>

      <div className={styles.workspace}>
        {/* Future interactive demo components */}

        <div className={styles.placeholder}>
          <div className={styles.placeholderIcon}>
            <ActiveIcon size={28} strokeWidth={1.5} />
          </div>

          <h3>{t(currentTab.label)}</h3>

          <p>{t("Interactive product preview")}</p>
        </div>
      </div>
    </div>
  );
}
