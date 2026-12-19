import { ArrowLeft, ChevronRight, ExternalLink, Info, MailCheck, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  getLocalizedMonitoringValue,
  MONITORING_REFERENCE_DATE,
  resolveMonitoringActivity,
} from "../../../utils/monitoring";
import { normalizeSearchValue } from "../../../utils/companyTechnologies";
import CompanyLogo from "../search/CompanyLogo";
import MonitoringSelect from "./MonitoringSelect";

import styles from "../../../styles/demo/MonitoringDemo.module.css";

const CATEGORY_LABELS = {
  financial: "Financial",
  legal: "Legal & administrative",
  technology: "Technology & digital",
  hiring: "Hiring",
  relationships: "Business relationships",
  contracts: "Contracts & projects",
  management: "Management",
  operations: "Operations",
  expansion: "Expansion & investments",
  procurement: "Procurement",
};

function dateFormatter(language) {
  return new Intl.DateTimeFormat(language, { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Brussels" });
}

function relativeDetection(date, language, t) {
  const detected = String(date || "").slice(0, 10);
  if (detected === MONITORING_REFERENCE_DATE) return t("Today");
  const reference = new Date(`${MONITORING_REFERENCE_DATE}T00:00:00Z`);
  const value = new Date(`${detected}T00:00:00Z`);
  const days = Math.round((reference - value) / 86400000);
  if (days === 1) return t("Yesterday");
  return dateFormatter(language).format(value);
}

export default function MonitoringActivity({
  monitoringState,
  onSetRead,
  onMarkAllRead,
  onOpenCompany,
  activityIds = null,
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language || "en";
  const [query, setQuery] = useState("");
  const [origin, setOrigin] = useState("all");
  const [category, setCategory] = useState("all");
  const [period, setPeriod] = useState("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const resolved = useMemo(() => {
    const allowed = activityIds ? new Set(activityIds) : null;
    const unique = new Map();
    monitoringState.activity.forEach((activity) => {
      if (allowed && !allowed.has(activity.id)) return;
      if (!unique.has(activity.id)) {
        const item = resolveMonitoringActivity(activity, monitoringState.monitors, monitoringState.lists, language);
        if (item) unique.set(activity.id, item);
      }
    });
    return [...unique.values()].sort((a, b) => b.simulatedDetectedAt.localeCompare(a.simulatedDetectedAt));
  }, [activityIds, language, monitoringState.activity, monitoringState.lists, monitoringState.monitors]);

  const origins = useMemo(() => [
    ...monitoringState.monitors.map((item) => ({ id: item.id, label: getLocalizedMonitoringValue(item, "name", language) })),
    ...monitoringState.lists.map((item) => ({ id: item.id, label: getLocalizedMonitoringValue(item, "name", language) })),
  ], [language, monitoringState.lists, monitoringState.monitors]);
  const categories = [...new Set(resolved.map((item) => item.category))];
  const originOptions = [
    { value: "all", label: t("All monitors and lists") },
    ...origins.map((item) => ({ value: item.id, label: item.label })),
  ];
  const categoryOptions = [
    { value: "all", label: t("All categories") },
    ...categories.map((item) => ({ value: item, label: t(CATEGORY_LABELS[item] || item) })),
  ];
  const periodOptions = [
    { value: "all", label: t("All time") },
    { value: "7", label: t("Last 7 days") },
    { value: "30", label: t("Last 30 days") },
  ];
  const filtered = resolved.filter((item) => {
    const normalized = normalizeSearchValue(query);
    const searchable = normalizeSearchValue([item.title, item.description, item.company.name, ...item.origins.map((entry) => entry.name)].join(" "));
    const periodDays = period === "7" ? 7 : period === "30" ? 30 : null;
    const detectionDay = String(item.simulatedDetectedAt).slice(0, 10);
    const daysOld = Math.round((new Date(`${MONITORING_REFERENCE_DATE}T00:00:00Z`) - new Date(`${detectionDay}T00:00:00Z`)) / 86400000);
    return (!normalized || searchable.includes(normalized)) &&
      (origin === "all" || item.monitorIds.includes(origin) || item.listIds.includes(origin)) &&
      (category === "all" || item.category === category) &&
      (!periodDays || daysOld <= periodDays) &&
      (!unreadOnly || !item.isRead);
  });
  const selected = filtered.find((item) => item.id === selectedId) || resolved.find((item) => item.id === selectedId) || null;

  function selectActivity(id) {
    setSelectedId(id);
    onSetRead(id, true);
  }

  return (
    <div className={styles.view}>
      <div className={styles.activityToolbar}>
        <strong>{t(filtered.length === 1 ? "{{count}} update" : "{{count}} updates", { count: filtered.length })}</strong>
        <label className={styles.searchField}>
          <Search size={16} aria-hidden="true" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Search updates...")} aria-label={t("Search updates")} />
        </label>
        <MonitoringSelect label={t("Filter by monitor or list")} value={origin} options={originOptions} onChange={setOrigin} />
        <MonitoringSelect label={t("Filter by category")} value={category} options={categoryOptions} onChange={setCategory} />
        <MonitoringSelect label={t("Filter by period")} value={period} options={periodOptions} onChange={setPeriod} />
        <button type="button" className={unreadOnly ? styles.filterActive : styles.filterButton} aria-pressed={unreadOnly} onClick={() => setUnreadOnly((value) => !value)}>{t("Unread only")}</button>
        <button type="button" className={styles.textAction} onClick={onMarkAllRead}>{t("Mark all as read")}</button>
      </div>

      <div className={`${styles.masterDetail} ${selected ? styles.masterDetailOpen : ""}`}>
        <div className={styles.list} aria-label={t("Monitoring activity")}>
          {filtered.map((item) => {
            const originLabel = item.origins[0]?.name || t("Monitoring");
            return (
              <button type="button" key={item.id} className={`${styles.activityRow} ${selected?.id === item.id ? styles.rowSelected : ""}`} onClick={() => selectActivity(item.id)} aria-pressed={selected?.id === item.id}>
                <CompanyLogo result={item.company} size="compact" alt="" />
                <span className={styles.rowCopy}>
                  <strong>{t(item.title)}</strong>
                  <small>{item.company.name}</small>
                </span>
                <span className={styles.rowOrigin}>{originLabel}{item.origins.length > 1 ? ` +${item.origins.length - 1}` : ""}</span>
                <time dateTime={item.simulatedDetectedAt}>{relativeDetection(item.simulatedDetectedAt, language, t)}</time>
                {!item.isRead && <span className={styles.unreadDot} aria-label={t("Unread")} />}
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            );
          })}
          {filtered.length === 0 && <p className={styles.empty}>{t("No monitoring updates match your filters.")}</p>}
        </div>

        {selected && (
          <aside className={styles.detail} aria-label={t("Activity details")}>
            <button type="button" className={styles.mobileBack} onClick={() => setSelectedId(null)}><ArrowLeft size={15} aria-hidden="true" />{t("Back to activity")}</button>
            <button type="button" className={styles.close} onClick={() => setSelectedId(null)} aria-label={t("Close activity details")}><X size={18} aria-hidden="true" /></button>
            <header className={styles.detailHeader}>
              <CompanyLogo result={selected.company} size="panel" alt="" />
              <div><h3>{t(selected.title)}</h3><p>{selected.company.name}</p></div>
            </header>
            <p className={styles.description}>{t(selected.description)}</p>
            <dl className={styles.facts}>
              <div><dt>{t("Category")}</dt><dd>{t(CATEGORY_LABELS[selected.category] || selected.category)}</dd></div>
              {selected.documentedDate && <div><dt>{t(selected.documentedDateLabel)}</dt><dd>{dateFormatter(language).format(new Date(`${selected.documentedDate}T00:00:00Z`))}</dd></div>}
              <div><dt>{t("Detected date")}</dt><dd>{dateFormatter(language).format(new Date(selected.simulatedDetectedAt))}</dd></div>
              <div><dt>{t("Buying intent")}</dt><dd>{t(selected.buyingIntent === "confirmed" ? "Confirmed" : "Not confirmed")}</dd></div>
            </dl>
            {selected.origins.length > 0 && <section className={styles.detailSection}><h4>{t("Monitoring origins")}</h4><div className={styles.tags}>{selected.origins.map((item) => <span key={`${item.type}-${item.id}`}>{item.name}</span>)}</div></section>}
            {selected.commercialImplications?.length > 0 && <section className={styles.detailSection}><h4>{t("Potential business implications")}</h4>{selected.commercialImplications.map((item) => <p key={item}>{t(item)}</p>)}</section>}
            {selected.sources.length > 0 && <section className={styles.detailSection}><h4>{t("Sources")}</h4>{selected.sources.map((source) => <a className={styles.source} key={source.id} href={source.url} target="_blank" rel="noreferrer"><ExternalLink size={14} aria-hidden="true" /><span>{source.publisher || source.title || t("Source")}</span></a>)}</section>}
            {selected.company.profileId && <button type="button" className={styles.primaryAction} onClick={() => onOpenCompany(selected.company.profileId)}>{t("View company profile")}</button>}
            <button type="button" className={styles.secondaryAction} onClick={() => onSetRead(selected.id, !selected.isRead)}><MailCheck size={15} aria-hidden="true" />{t(selected.isRead ? "Mark as unread" : "Mark as read")}</button>
            <p className={styles.evidenceNote}><Info size={14} aria-hidden="true" />{t("Detection dates and monitoring activity are simulated for this demonstration.")}</p>
          </aside>
        )}
      </div>
    </div>
  );
}
