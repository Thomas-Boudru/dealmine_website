import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Search, Building2, Radar } from "lucide-react";
import companyProfileData from "../../data/demo/companyProfiles.json";
import CompanyDemo from "./company/CompanyDemo";
import MonitoringDemo from "./monitoring/MonitoringDemo";
import SearchDemo from "./search/SearchDemo";
import { createInitialMonitoringState } from "../../utils/monitoring";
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
    id: "monitoring",
    label: "Monitoring",
    icon: Radar,
  },
];

export default function DemoFrame() {
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState("search");
  const [selectedCompanyId, setSelectedCompanyId] = useState(
    companyProfileData.defaultCompanyId,
  );
  const [monitoringState, setMonitoringState] = useState(createInitialMonitoringState);
  const [requestedSearch, setRequestedSearch] = useState(null);

  const tabsRef = useRef(null);

  const currentTab = TABS.find((tab) => tab.id === activeTab);

  const availableCompanyIds = companyProfileData.profiles.flatMap(
    (profile) => profile.searchResultIds || [],
  );

  function handleViewCompany(searchResultId) {
    const profile = companyProfileData.profiles.find((item) =>
      item.searchResultIds?.includes(searchResultId),
    );

    if (!profile) return;

    setSelectedCompanyId(profile.id);
    setActiveTab("company");
  }

  function openCompanyProfile(profileId) {
    setSelectedCompanyId(profileId);
    setActiveTab("company");
  }

  function openSearchScenario(scenarioId) {
    setRequestedSearch({
      scenarioId,
      openResults: Boolean(scenarioId),
      requestId: Date.now(),
    });
    setActiveTab("search");
  }

  function createMonitor(configuration) {
    setMonitoringState((current) => {
      const duplicate = current.monitors.find(
        (monitor) => !monitor.deleted && monitor.scenarioId === configuration.scenarioId,
      );
      if (duplicate) return current;
      return {
        ...current,
        monitors: [
          ...current.monitors,
          {
            id: `monitor-${configuration.scenarioId}-${Date.now()}`,
            scenarioId: configuration.scenarioId,
            name: configuration.name,
            status: "active",
            schedule: {
              frequency: configuration.frequency || "weekly",
              weekday: configuration.weekday || "monday",
              localTime: configuration.localTime || "08:00",
            },
            emailEnabled: configuration.emailEnabled ?? true,
            sendEmptyDigest: configuration.sendEmptyDigest ?? false,
            nextRunAt: null,
            isUserCreated: true,
          },
        ],
      };
    });
  }

  function updateMonitor(id, updates) {
    setMonitoringState((current) => ({
      ...current,
      monitors: current.monitors.map((monitor) =>
        monitor.id === id ? { ...monitor, ...updates } : monitor,
      ),
    }));
  }

  function deleteMonitor(id) {
    updateMonitor(id, { deleted: true, status: "paused", nextRunAt: null });
  }

  function createList(input) {
    const id = `list-${Date.now()}`;
    setMonitoringState((current) => ({
      ...current,
      lists: [
        ...current.lists,
        {
          id,
          name: input.name,
          companyIds: [...new Set(input.companyIds || [])],
          categories: ["all"],
          status: "active",
          schedule: { frequency: "weekly", weekday: "monday", dayOfMonth: null, localTime: "08:00" },
          emailEnabled: true,
          sendEmptyDigest: false,
          criticalAlerts: false,
          isUserCreated: true,
        },
      ],
    }));
    return id;
  }

  function updateList(id, updates) {
    setMonitoringState((current) => ({
      ...current,
      lists: current.lists.map((list) => list.id === id ? { ...list, ...updates } : list),
    }));
  }

  function deleteList(id) {
    updateList(id, { deleted: true });
  }

  function toggleMembership(listId, companyId, included) {
    setMonitoringState((current) => ({
      ...current,
      lists: current.lists.map((list) => {
        if (list.id !== listId) return list;
        const companyIds = included
          ? [...new Set([...list.companyIds, companyId])]
          : list.companyIds.filter((id) => id !== companyId);
        return { ...list, companyIds };
      }),
    }));
  }

  function setActivityRead(id, isRead) {
    setMonitoringState((current) => ({
      ...current,
      activity: current.activity.map((item) => item.id === id ? { ...item, isRead } : item),
    }));
  }

  function markAllRead() {
    setMonitoringState((current) => ({
      ...current,
      activity: current.activity.map((item) => ({ ...item, isRead: true })),
    }));
  }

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
        <div
          className={`${styles.demoScreen} ${
            activeTab !== "search" ? styles.hiddenScreen : ""
          }`}
          aria-hidden={activeTab !== "search"}
        >
          <SearchDemo
            onViewCompany={handleViewCompany}
            availableCompanyIds={availableCompanyIds}
            requestedSearch={requestedSearch}
            monitors={monitoringState.monitors.filter((monitor) => !monitor.deleted)}
            onCreateMonitor={createMonitor}
            onOpenMonitoring={() => setActiveTab("monitoring")}
          />
        </div>

        <div
          className={`${styles.demoScreen} ${
            activeTab !== "company" ? styles.hiddenScreen : ""
          }`}
          aria-hidden={activeTab !== "company"}
        >
          <CompanyDemo
            companyId={selectedCompanyId}
            companyLists={monitoringState.lists.filter((list) => !list.deleted)}
            onToggleMembership={toggleMembership}
            onCreateList={createList}
          />
        </div>

        <div
          className={`${styles.demoScreen} ${activeTab !== "monitoring" ? styles.hiddenScreen : ""}`}
          aria-hidden={activeTab !== "monitoring"}
        >
          <MonitoringDemo
            monitoringState={monitoringState}
            onSetRead={setActivityRead}
            onMarkAllRead={markAllRead}
            onUpdateMonitor={updateMonitor}
            onDeleteMonitor={deleteMonitor}
            onCreateList={createList}
            onUpdateList={updateList}
            onDeleteList={deleteList}
            onToggleMembership={toggleMembership}
            onOpenSearch={openSearchScenario}
            onOpenCompany={openCompanyProfile}
          />
        </div>
      </div>
    </div>
  );
}
