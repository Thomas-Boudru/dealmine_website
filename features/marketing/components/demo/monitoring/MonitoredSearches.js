import { ArrowLeft, ChevronRight, Edit3, Pause, Play, Plus, Search, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  getLocalizedMonitoringValue,
  getNextMonitoringRun,
} from "../../../utils/monitoring";
import { normalizeSearchValue } from "../../../utils/companyTechnologies";
import { SEARCH_SCENARIOS } from "../../../data/demo/searchScenarios";

import styles from "../../../styles/demo/MonitoringDemo.module.css";

function frequencyLabel(schedule) {
  return schedule?.frequency === "monthly" ? "Monthly digest" : "Weekly digest";
}

const WEEKLY_SCHEDULE_LABELS = {
  monday: "Every Monday",
  tuesday: "Every Tuesday",
  wednesday: "Every Wednesday",
  thursday: "Every Thursday",
  friday: "Every Friday",
};

function scheduleLabel(schedule, t) {
  if (!schedule) return "";
  const time = schedule.localTime ? ` · ${schedule.localTime}` : "";

  if (schedule.frequency === "monthly") {
    return `${t("Day {{day}} of each month", { day: schedule.dayOfMonth || 1 })}${time}`;
  }

  return `${t(WEEKLY_SCHEDULE_LABELS[schedule.weekday] || "Every Monday")}${time}`;
}

export default function MonitoredSearches({
  monitoringState,
  onUpdateMonitor,
  onDeleteMonitor,
  onOpenSearch,
  onOpenRunActivity,
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language || "en";
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [editing, setEditing] = useState(false);
  const monitors = monitoringState.monitors.filter((monitor) => !monitor.deleted);
  const filtered = monitors.filter((monitor) => normalizeSearchValue(getLocalizedMonitoringValue(monitor, "name", language)).includes(normalizeSearchValue(query)));
  const selected = monitors.find((monitor) => monitor.id === selectedId) || null;
  const unreadCounts = useMemo(() => Object.fromEntries(monitors.map((monitor) => [
    monitor.id,
    monitoringState.activity.filter((activity) => activity.monitorIds.includes(monitor.id) && !activity.isRead).length,
  ])), [monitors, monitoringState.activity]);

  const runs = selected
    ? monitoringState.runs.filter((run) => run.monitorId === selected.id).sort((a, b) => b.executedAt.localeCompare(a.executedAt))
    : [];
  const scenario = selected ? SEARCH_SCENARIOS.find((item) => item.id === selected.scenarioId) : null;
  const formatDateTime = (date) => new Intl.DateTimeFormat(language, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" }).format(new Date(date));

  function closeDetails() {
    setSelectedId(null);
    setEditing(false);
  }

  return (
    <div className={styles.view}>
      <div className={styles.simpleToolbar}>
        <strong>{t(filtered.length === 1 ? "{{count}} monitored search" : "{{count}} monitored searches", { count: filtered.length })}</strong>
        <label className={styles.searchField}><Search size={16} aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Search monitored searches...")} aria-label={t("Search monitored searches")} /></label>
        <button type="button" className={styles.darkAction} onClick={() => onOpenSearch(null)}><Plus size={16} aria-hidden="true" />{t("Monitor a search")}</button>
      </div>

      <div className={`${styles.masterDetail} ${selected ? styles.masterDetailOpen : ""}`}>
        <div className={styles.list} aria-label={t("Monitored searches results")}>
          {filtered.map((monitor) => (
            <button type="button" key={monitor.id} className={`${styles.monitorRow} ${selected?.id === monitor.id ? styles.rowSelected : ""}`} onClick={() => { setSelectedId(monitor.id); setEditing(false); }} aria-pressed={selected?.id === monitor.id}>
              <span className={styles.neutralIcon}><Search size={18} aria-hidden="true" /></span>
              <span className={styles.rowCopy}><strong>{getLocalizedMonitoringValue(monitor, "name", language)}</strong><small>{scheduleLabel(monitor.schedule, t)}</small></span>
              <span className={styles.rowAside}>
                {unreadCounts[monitor.id] > 0 && <span className={styles.newCount}>{t(unreadCounts[monitor.id] === 1 ? "{{count}} new update" : "{{count}} new updates", { count: unreadCounts[monitor.id] })}</span>}
                {monitor.status === "paused" && <span className={styles.pausedLabel}><Pause size={12} aria-hidden="true" />{t("Paused")}</span>}
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ))}
          {filtered.length === 0 && <p className={styles.empty}>{t("No monitored searches match your search.")}</p>}
        </div>

        {selected && (
          <aside className={styles.detail} aria-label={t("Monitored search details")}>
            <button type="button" className={styles.mobileBack} onClick={closeDetails}><ArrowLeft size={15} aria-hidden="true" />{t("Back to monitored searches")}</button>
            <button type="button" className={styles.close} onClick={closeDetails} aria-label={t("Close monitored search details")}><X size={18} aria-hidden="true" /></button>
            <header className={styles.plainHeader}><span className={styles.neutralIconLarge}><Search size={23} aria-hidden="true" /></span><div><h3>{getLocalizedMonitoringValue(selected, "name", language)}</h3><p>{selected.status === "paused" ? t("Paused") : t("Active")}</p></div></header>

            {editing ? (
              <MonitorEditForm monitor={selected} onCancel={() => setEditing(false)} onSave={(updates) => { onUpdateMonitor(selected.id, updates); setEditing(false); }} onDelete={() => { if (window.confirm(t("Delete this monitor?"))) { onDeleteMonitor(selected.id); closeDetails(); } }} />
            ) : (
              <>
                <dl className={styles.facts}>
                  <div><dt>{t("Original AI query")}</dt><dd>{scenario ? t(scenario.query) : t("Not available")}</dd></div>
                  <div><dt>{t("Frequency")}</dt><dd>{t(frequencyLabel(selected.schedule))}</dd></div>
                  <div><dt>{t("Email notifications")}</dt><dd>{t(selected.emailEnabled ? "Enabled" : "Disabled")}</dd></div>
                  {runs[0] && <div><dt>{t("Last completed execution")}</dt><dd>{formatDateTime(runs[0].executedAt)}</dd></div>}
                  {selected.status !== "paused" && selected.nextRunAt && <div><dt>{t("Next scheduled execution")}</dt><dd>{formatDateTime(selected.nextRunAt)}</dd></div>}
                </dl>
                <div className={styles.actionRow}>
                  <button type="button" onClick={() => setEditing(true)}><Edit3 size={14} aria-hidden="true" />{t("Edit monitor")}</button>
                  <button type="button" onClick={() => onUpdateMonitor(selected.id, { status: selected.status === "paused" ? "active" : "paused", nextRunAt: selected.status === "paused" ? getNextMonitoringRun(selected.schedule) : null })}>{selected.status === "paused" ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}{t(selected.status === "paused" ? "Resume" : "Pause")}</button>
                  <button type="button" onClick={() => onOpenSearch(selected.scenarioId)}><Search size={14} aria-hidden="true" />{t("View results")}</button>
                </div>
                {runs.length > 0 && <section className={styles.detailSection}><h4>{t("Recent runs")}</h4>{runs.map((run) => <button type="button" className={styles.runRow} key={run.id} onClick={() => onOpenRunActivity(run.activityIds)} disabled={run.status !== "completed"}><span>{formatDateTime(run.executedAt)}</span><strong>{run.status !== "completed" ? t("Execution failed") : run.newMatchCount ? t(run.newMatchCount === 1 ? "{{count}} new match" : "{{count}} new matches", { count: run.newMatchCount }) : t("No changes detected")}</strong></button>)}</section>}
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

function MonitorEditForm({ monitor, onCancel, onSave, onDelete }) {
  const { t } = useTranslation();
  const [name, setName] = useState(monitor.name);
  const [frequency, setFrequency] = useState(monitor.schedule.frequency);
  const [weekday, setWeekday] = useState(monitor.schedule.weekday || "monday");
  const [localTime, setLocalTime] = useState(monitor.schedule.localTime || "08:00");
  const [emailEnabled, setEmailEnabled] = useState(monitor.emailEnabled);
  const [sendEmptyDigest, setSendEmptyDigest] = useState(monitor.sendEmptyDigest);
  return (
    <form className={styles.settingsForm} onSubmit={(event) => { event.preventDefault(); onSave({ name, schedule: { ...monitor.schedule, frequency, weekday: frequency === "weekly" ? weekday : null, localTime }, emailEnabled, sendEmptyDigest }); }}>
      <label>{t("Monitor name")}<input value={name} onChange={(event) => setName(event.target.value)} required /></label>
      <label>{t("Frequency")}<select value={frequency} onChange={(event) => setFrequency(event.target.value)}><option value="weekly">{t("Weekly digest")}</option><option value="monthly">{t("Monthly digest")}</option></select></label>
      {frequency === "weekly" && <label>{t("Delivery day")}<select value={weekday} onChange={(event) => setWeekday(event.target.value)}><option value="monday">{t("Monday")}</option><option value="friday">{t("Friday")}</option></select></label>}
      <label>{t("Delivery time")}<input type="time" value={localTime} onChange={(event) => setLocalTime(event.target.value)} /></label>
      <label className={styles.checkLabel}><input type="checkbox" checked={emailEnabled} onChange={(event) => setEmailEnabled(event.target.checked)} />{t("Email notifications")}</label>
      <label className={styles.checkLabel}><input type="checkbox" checked={sendEmptyDigest} onChange={(event) => setSendEmptyDigest(event.target.checked)} />{t("Send reports when no changes are detected")}</label>
      <div className={styles.formActions}><button type="submit">{t("Save changes")}</button><button type="button" onClick={onCancel}>{t("Cancel")}</button><button type="button" className={styles.dangerAction} onClick={onDelete}><Trash2 size={14} aria-hidden="true" />{t("Delete monitor")}</button></div>
    </form>
  );
}
