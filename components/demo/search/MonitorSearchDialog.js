import { Radar, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import styles from "../../../styles/demo/MonitoringDemo.module.css";

export default function MonitorSearchDialog({ scenario, onClose, onCreate }) {
  const { t } = useTranslation();
  const [name, setName] = useState(t(scenario.label));
  const [frequency, setFrequency] = useState("weekly");
  const [weekday, setWeekday] = useState("monday");
  const [localTime, setLocalTime] = useState("08:00");
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [sendEmptyDigest, setSendEmptyDigest] = useState(false);
  return (
    <div className={styles.dialogBackdrop}>
      <form className={styles.dialog} onSubmit={(event) => { event.preventDefault(); onCreate({ scenarioId: scenario.id, name, frequency, weekday, localTime, emailEnabled, sendEmptyDigest }); }}>
        <button type="button" className={styles.close} onClick={onClose} aria-label={t("Close")}><X size={18} aria-hidden="true" /></button>
        <h3>{t("Monitor search")}</h3>
        <p className={styles.dialogQuery}>{t(scenario.query)}</p>
        <label>{t("Monitor name")}<input value={name} onChange={(event) => setName(event.target.value)} required /></label>
        <label>{t("Frequency")}<select value={frequency} onChange={(event) => setFrequency(event.target.value)}><option value="weekly">{t("Weekly digest")}</option><option value="monthly">{t("Monthly digest")}</option></select></label>
        {frequency === "weekly" && <label>{t("Delivery day")}<select value={weekday} onChange={(event) => setWeekday(event.target.value)}><option value="monday">{t("Monday")}</option><option value="friday">{t("Friday")}</option></select></label>}
        <label>{t("Delivery time")}<input type="time" value={localTime} onChange={(event) => setLocalTime(event.target.value)} /></label>
        <p className={styles.timezone}>Europe/Brussels</p>
        <label className={styles.checkLabel}><input type="checkbox" checked={emailEnabled} onChange={(event) => setEmailEnabled(event.target.checked)} />{t("Email notifications")}</label>
        <label className={styles.checkLabel}><input type="checkbox" checked={sendEmptyDigest} onChange={(event) => setSendEmptyDigest(event.target.checked)} />{t("Send reports when no changes are detected")}</label>
        <button type="submit" className={styles.darkAction}><Radar size={15} aria-hidden="true" />{t("Create monitor")}</button>
      </form>
    </div>
  );
}
