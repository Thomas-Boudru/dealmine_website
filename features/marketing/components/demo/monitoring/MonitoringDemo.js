import { Info } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import CompanyLists from "./CompanyLists";
import MonitoredSearches from "./MonitoredSearches";
import MonitoringActivity from "./MonitoringActivity";
import MonitoringTabs from "./MonitoringTabs";

import styles from "../../../styles/demo/MonitoringDemo.module.css";

export default function MonitoringDemo({
  monitoringState,
  onSetRead,
  onMarkAllRead,
  onUpdateMonitor,
  onDeleteMonitor,
  onCreateList,
  onUpdateList,
  onDeleteList,
  onToggleMembership,
  onOpenSearch,
  onOpenCompany,
}) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("activity");
  const [activityIds, setActivityIds] = useState(null);

  function showActivity(ids = null) {
    setActivityIds(ids);
    setActiveTab("activity");
  }

  return (
    <div className={styles.monitoringDemo}>
      <MonitoringTabs activeTab={activeTab} onChange={(tab) => { setActiveTab(tab); if (tab === "activity") setActivityIds(null); }} />
      <div role="tabpanel" id={`monitoring-panel-${activeTab}`} className={styles.panel}>
        {activeTab === "activity" ? (
          <MonitoringActivity monitoringState={monitoringState} onSetRead={onSetRead} onMarkAllRead={onMarkAllRead} onOpenCompany={onOpenCompany} activityIds={activityIds} />
        ) : activeTab === "searches" ? (
          <MonitoredSearches monitoringState={monitoringState} onUpdateMonitor={onUpdateMonitor} onDeleteMonitor={onDeleteMonitor} onOpenSearch={onOpenSearch} onOpenRunActivity={showActivity} />
        ) : (
          <CompanyLists monitoringState={monitoringState} onCreateList={onCreateList} onUpdateList={onUpdateList} onDeleteList={onDeleteList} onToggleMembership={onToggleMembership} onOpenCompany={onOpenCompany} onOpenActivity={showActivity} />
        )}
      </div>
      <p className={styles.disclaimer}><Info size={13} aria-hidden="true" />{t("Monitoring schedules, detections and notifications are simulated for this demonstration.")}</p>
    </div>
  );
}
