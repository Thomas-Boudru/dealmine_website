import { useTranslation } from "react-i18next";

import styles from "../../../styles/demo/CompanyContracts.module.css";

export default function ContractTimeline({ startDate, endDate, estimated, formatDate }) {
  const { t } = useTranslation();
  if (!startDate || !endDate) return null;

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const now = new Date();
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) {
    return null;
  }

  const progress = Math.min(
    100,
    Math.max(0, ((now.getTime() - start.getTime()) / (end.getTime() - start.getTime())) * 100),
  );
  const endPassed = now > end;

  return (
    <section className={styles.timeline} aria-label={t("Contract timeline")}>
      <strong>
        {endPassed
          ? t("Documented end date passed")
          : estimated
            ? t("Estimated expiry")
            : t("Documented contract period")}
      </strong>
      <div className={styles.timelineTrack}>
        <span style={{ width: `${progress}%` }} />
        <i style={{ left: `${progress}%` }} />
      </div>
      <div className={styles.timelineDates}>
        <time dateTime={startDate}>{formatDate(startDate)}</time>
        <time dateTime={endDate}>{formatDate(endDate)}</time>
      </div>
    </section>
  );
}
