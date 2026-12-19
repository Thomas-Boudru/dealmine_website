import { ArrowLeft, ChevronRight, Edit3, Folder, Plus, Search, Trash2, UserPlus, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  getLocalizedMonitoringValue,
  getMonitoringCompanies,
  resolveMonitoringActivity,
} from "../../../utils/monitoring";
import { normalizeSearchValue } from "../../../utils/companyTechnologies";
import CompanyLogo from "../search/CompanyLogo";
import CompanySelector from "./CompanySelector";

import styles from "../../../styles/demo/MonitoringDemo.module.css";

const CATEGORY_OPTIONS = [
  ["financial", "Financial"],
  ["legal", "Legal & administrative"],
  ["technology", "Technology & digital"],
  ["hiring", "Hiring"],
  ["relationships", "Business relationships"],
  ["contracts", "Contracts & projects"],
  ["management", "Management"],
  ["operations", "Operations"],
  ["expansion", "Expansion & investments"],
  ["procurement", "Procurement"],
];

const WEEKDAYS = [
  ["monday", "Monday"],
  ["tuesday", "Tuesday"],
  ["wednesday", "Wednesday"],
  ["thursday", "Thursday"],
  ["friday", "Friday"],
];

export default function CompanyLists({
  monitoringState,
  onCreateList,
  onUpdateList,
  onDeleteList,
  onToggleMembership,
  onOpenCompany,
  onOpenActivity,
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language || "en";
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [detailView, setDetailView] = useState("companies");
  const [creating, setCreating] = useState(false);
  const [adding, setAdding] = useState(false);
  const lists = monitoringState.lists.filter((list) => !list.deleted);
  const companies = useMemo(() => getMonitoringCompanies(language), [language]);
  const filtered = lists.filter((list) => normalizeSearchValue(getLocalizedMonitoringValue(list, "name", language)).includes(normalizeSearchValue(query)));
  const selected = lists.find((list) => list.id === selectedId) || null;
  const selectedCompanies = selected ? selected.companyIds.map((id) => companies.find((company) => company.id === id)).filter(Boolean) : [];
  const unreadCounts = useMemo(() => Object.fromEntries(lists.map((list) => [
    list.id,
    monitoringState.activity.filter((activity) => activity.listIds.includes(list.id) && !activity.isRead).length,
  ])), [lists, monitoringState.activity]);
  const listActivity = selected
    ? monitoringState.activity
        .filter((activity) => activity.listIds.includes(selected.id))
        .map((activity) => resolveMonitoringActivity(activity, monitoringState.monitors, monitoringState.lists, language))
        .filter(Boolean)
    : [];

  function getCompanyUnreadCount(companyId) {
    if (!selected) return 0;
    return monitoringState.activity.filter(
      (activity) =>
        activity.companyId === companyId &&
        activity.listIds.includes(selected.id) &&
        !activity.isRead,
    ).length;
  }

  function closeDetails() {
    setSelectedId(null);
    setAdding(false);
    setDetailView("companies");
  }

  return (
    <div className={styles.view}>
      <div className={styles.simpleToolbar}>
        <strong>{t(filtered.length === 1 ? "{{count}} company list" : "{{count}} company lists", { count: filtered.length })}</strong>
        <label className={styles.searchField}><Search size={16} aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Search company lists...")} aria-label={t("Search company lists")} /></label>
        <button type="button" className={styles.darkAction} onClick={() => setCreating(true)}><Plus size={16} aria-hidden="true" />{t("New list")}</button>
      </div>

      <div className={`${styles.masterDetail} ${selected ? styles.masterDetailOpen : ""}`}>
        <div className={styles.list} aria-label={t("Company list results")}>
          {filtered.map((list) => (
            <button type="button" key={list.id} className={`${styles.monitorRow} ${selected?.id === list.id ? styles.rowSelected : ""}`} onClick={() => { setSelectedId(list.id); setAdding(false); setDetailView("companies"); }} aria-pressed={selected?.id === list.id}>
              <span className={styles.neutralIcon}><Folder size={18} aria-hidden="true" /></span>
              <span className={styles.rowCopy}><strong>{getLocalizedMonitoringValue(list, "name", language)}</strong><small>{t(list.companyIds.length === 1 ? "{{count}} company" : "{{count}} companies", { count: list.companyIds.length })}</small></span>
              <span className={styles.rowAside}>
                <CompanyLogoPreview companies={list.companyIds.map((id) => companies.find((company) => company.id === id)).filter(Boolean)} constrained={Boolean(selected)} />
                <span className={styles.updateCountSlot}>{unreadCounts[list.id] > 0 && <span className={styles.newCount}>{t(unreadCounts[list.id] === 1 ? "{{count}} new update" : "{{count}} new updates", { count: unreadCounts[list.id] })}</span>}</span>
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ))}
          {filtered.length === 0 && <p className={styles.empty}>{t("No company lists match your search.")}</p>}
        </div>

        {selected && (
          <aside className={styles.detail} aria-label={t("Company list details")}>
            <button type="button" className={styles.mobileBack} onClick={closeDetails}><ArrowLeft size={15} aria-hidden="true" />{t("Back to company lists")}</button>
            <button type="button" className={styles.close} onClick={closeDetails} aria-label={t("Close company list details")}><X size={18} aria-hidden="true" /></button>
            <header className={styles.plainHeader}><span className={styles.neutralIconLarge}><Folder size={23} aria-hidden="true" /></span><div><h3>{getLocalizedMonitoringValue(selected, "name", language)}</h3><p>{t(selected.companyIds.length === 1 ? "{{count}} company" : "{{count}} companies", { count: selected.companyIds.length })} · {t(selected.schedule.frequency === "monthly" ? "Monthly digest" : "Weekly digest")}</p></div></header>
            <div className={styles.actionRow}><button type="button" onClick={() => setAdding((value) => !value)}><UserPlus size={14} aria-hidden="true" />{t("Add companies")}</button><button type="button" onClick={() => setDetailView("settings")}><Edit3 size={14} aria-hidden="true" />{t("Edit list")}</button></div>
            <div className={styles.subTabs} role="tablist" aria-label={t("Company list sections")}>
              {["companies", "activity", "settings"].map((view) => <button type="button" role="tab" aria-selected={detailView === view} className={detailView === view ? styles.subTabActive : ""} key={view} onClick={() => { setDetailView(view); setAdding(false); }}>{t(view === "companies" ? "Companies" : view === "activity" ? "Activity" : "Settings")}</button>)}
            </div>

            {adding && <AddCompanies companies={companies} list={selected} onToggleMembership={onToggleMembership} onDone={() => setAdding(false)} />}
            {!adding && detailView === "companies" && <div className={styles.companyRows}>{selectedCompanies.map((company) => { const unreadCount = getCompanyUnreadCount(company.id); return <div className={styles.companyRow} key={company.id}><CompanyLogo result={company} size="compact" alt="" /><span><strong>{company.name}</strong><small>{t(company.industry || company.location || "Not available")}</small></span>{unreadCount > 0 && <span className={styles.companyUnread}>{t(unreadCount === 1 ? "{{count}} unread update" : "{{count}} unread updates", { count: unreadCount })}</span>}{company.profileId && <button type="button" onClick={() => onOpenCompany(company.profileId)}>{t("Open")}</button>}<button type="button" className={styles.iconAction} onClick={() => onToggleMembership(selected.id, company.id, false)} aria-label={t("Remove {{company}} from list", { company: company.name })}><X size={14} aria-hidden="true" /></button></div>; })}</div>}
            {!adding && detailView === "activity" && <div className={styles.compactActivity}>{listActivity.map((activity) => <button type="button" key={activity.id} onClick={() => onOpenActivity([activity.id])}><span><strong>{t(activity.title)}</strong><small>{activity.company.name}</small></span><ChevronRight size={15} aria-hidden="true" /></button>)}{listActivity.length === 0 && <p className={styles.empty}>{t("No activity for this list.")}</p>}</div>}
            {!adding && detailView === "settings" && <ListSettings list={selected} onSave={(updates) => onUpdateList(selected.id, updates)} onDelete={() => { if (window.confirm(t("Delete this list?"))) { onDeleteList(selected.id); closeDetails(); } }} />}
          </aside>
        )}
      </div>

      {creating && <CreateListDialog companies={companies} onClose={() => setCreating(false)} onCreate={(list) => { onCreateList(list); setCreating(false); }} />}
    </div>
  );
}

function CompanyLogoPreview({ companies, constrained }) {
  const [viewportLimit, setViewportLimit] = useState(4);

  useEffect(() => {
    const narrowQuery = window.matchMedia("(max-width: 360px)");
    const mobileQuery = window.matchMedia("(max-width: 768px)");

    function updateLimit() {
      setViewportLimit(narrowQuery.matches ? 0 : mobileQuery.matches ? 2 : 4);
    }

    updateLimit();
    narrowQuery.addEventListener("change", updateLimit);
    mobileQuery.addEventListener("change", updateLimit);
    return () => {
      narrowQuery.removeEventListener("change", updateLimit);
      mobileQuery.removeEventListener("change", updateLimit);
    };
  }, []);

  const limit = constrained ? Math.min(viewportLimit, 2) : viewportLimit;
  if (limit === 0 || companies.length === 0) return null;

  const visibleCompanies = companies.slice(0, limit);
  const remaining = companies.length - visibleCompanies.length;

  return (
    <span className={styles.logoPreview} aria-hidden="true">
      {visibleCompanies.map((company) => <CompanyLogo result={company} size="preview" alt="" key={company.id} />)}
      {remaining > 0 && <span className={styles.logoRemainder}>+{remaining}</span>}
    </span>
  );
}

function AddCompanies({ companies, list, onToggleMembership, onDone }) {
  const { t } = useTranslation();
  const [selectedIds, setSelectedIds] = useState([]);

  function addSelectedCompanies() {
    selectedIds.forEach((companyId) => onToggleMembership(list.id, companyId, true));
    onDone();
  }

  return (
    <section className={styles.addCompanies}>
      <CompanySelector
        companies={companies}
        selectedIds={selectedIds}
        lockedIds={list.companyIds}
        onChange={setSelectedIds}
      />
      <div className={styles.selectorActions}>
        <button type="button" onClick={onDone}>{t("Cancel")}</button>
        <button type="button" className={styles.primaryAction} disabled={selectedIds.length === 0} onClick={addSelectedCompanies}>{t("Add selected companies")}</button>
      </div>
    </section>
  );
}

function ListSettings({ list, onSave, onDelete }) {
  const { t } = useTranslation();
  const [name, setName] = useState(list.name);
  const [frequency, setFrequency] = useState(list.schedule.frequency);
  const [weekday, setWeekday] = useState(list.schedule.weekday || "monday");
  const [dayOfMonth, setDayOfMonth] = useState(list.schedule.dayOfMonth || 1);
  const [localTime, setLocalTime] = useState(list.schedule.localTime || "08:00");
  const [emailEnabled, setEmailEnabled] = useState(list.emailEnabled);
  const [criticalAlerts, setCriticalAlerts] = useState(list.criticalAlerts);
  const [sendEmptyDigest, setSendEmptyDigest] = useState(list.sendEmptyDigest);
  const [categories, setCategories] = useState(list.categories?.length ? list.categories : ["all"]);

  function toggleCategory(category, checked) {
    if (category === "all") {
      setCategories(["all"]);
      return;
    }

    setCategories((current) => {
      const withoutAll = current.filter((item) => item !== "all");
      const next = checked
        ? [...new Set([...withoutAll, category])]
        : withoutAll.filter((item) => item !== category);
      return next.length ? next : ["all"];
    });
  }

  return (
    <form
      className={styles.settingsForm}
      onSubmit={(event) => {
        event.preventDefault();
        onSave({
          name,
          schedule: {
            ...list.schedule,
            frequency,
            weekday: frequency === "weekly" ? weekday : null,
            dayOfMonth: frequency === "monthly" ? Number(dayOfMonth) : null,
            localTime,
          },
          categories,
          emailEnabled,
          criticalAlerts,
          sendEmptyDigest,
        });
      }}
    >
      <label>{t("List name")}<input value={name} onChange={(event) => setName(event.target.value)} required /></label>
      <label>{t("Frequency")}<select value={frequency} onChange={(event) => setFrequency(event.target.value)}><option value="weekly">{t("Weekly digest")}</option><option value="monthly">{t("Monthly digest")}</option></select></label>
      {frequency === "weekly" ? (
        <label>{t("Delivery day")}<select value={weekday} onChange={(event) => setWeekday(event.target.value)}>{WEEKDAYS.map(([value, label]) => <option value={value} key={value}>{t(label)}</option>)}</select></label>
      ) : (
        <label>{t("Day of month")}<input type="number" min="1" max="28" value={dayOfMonth} onChange={(event) => setDayOfMonth(event.target.value)} /></label>
      )}
      <label>{t("Delivery time")}<input type="time" value={localTime} onChange={(event) => setLocalTime(event.target.value)} /></label>
      <fieldset className={styles.categorySettings}>
        <legend>{t("Signal categories")}</legend>
        <label className={styles.checkLabel}><input type="checkbox" checked={categories.includes("all")} onChange={() => toggleCategory("all", true)} />{t("All categories")}</label>
        {CATEGORY_OPTIONS.map(([value, label]) => <label className={styles.checkLabel} key={value}><input type="checkbox" checked={!categories.includes("all") && categories.includes(value)} onChange={(event) => toggleCategory(value, event.target.checked)} />{t(label)}</label>)}
      </fieldset>
      <label className={styles.checkLabel}><input type="checkbox" checked={emailEnabled} onChange={(event) => setEmailEnabled(event.target.checked)} />{t("Email notifications")}</label>
      <label className={styles.checkLabel}><input type="checkbox" checked={criticalAlerts} onChange={(event) => setCriticalAlerts(event.target.checked)} />{t("Immediate critical-risk notifications")}</label>
      <label className={styles.checkLabel}><input type="checkbox" checked={sendEmptyDigest} onChange={(event) => setSendEmptyDigest(event.target.checked)} />{t("Send reports when no changes are detected")}</label>
      <div className={styles.formActions}><button type="submit">{t("Save changes")}</button><button type="button" className={styles.dangerAction} onClick={onDelete}><Trash2 size={14} aria-hidden="true" />{t("Delete list")}</button></div>
    </form>
  );
}

function CreateListDialog({ companies, onClose, onCreate }) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [selected, setSelected] = useState([]);
  const canCreate = name.trim().length > 0;

  return (
    <div className={styles.dialogBackdrop}>
      <form
        className={`${styles.dialog} ${styles.companyListDialog}`}
        onSubmit={(event) => {
          event.preventDefault();
          if (!canCreate) return;
          onCreate({ name: name.trim(), companyIds: selected });
        }}
      >
        <button type="button" className={styles.close} onClick={onClose} aria-label={t("Close")}><X size={18} aria-hidden="true" /></button>
        <h3>{t("New company list")}</h3>
        <label className={styles.listNameField}>{t("List name")}<input value={name} onChange={(event) => setName(event.target.value)} autoFocus /></label>
        <CompanySelector companies={companies} selectedIds={selected} onChange={setSelected} optional />
        <div className={styles.dialogFooter}>
          <button type="button" className={styles.secondaryAction} onClick={onClose}>{t("Cancel")}</button>
          <button type="submit" className={styles.darkAction} disabled={!canCreate}>{t("Create list")}</button>
        </div>
      </form>
    </div>
  );
}
