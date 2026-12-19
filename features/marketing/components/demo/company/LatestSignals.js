import { ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { getLocalizedValue } from "../../../utils/companyTechnologies";
import { getSignalDateInfo, sortSignals } from "../../../utils/companySignals";
import SignalIcon from "./SignalIcon";

import styles from "../../../styles/demo/CompanyDemo.module.css";

export default function LatestSignals({ signals, onViewAll, onOpenSignal }) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language || "en";
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(language, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
    [language],
  );
  const latestSignals = sortSignals(signals).slice(0, 3);
  const formatDate = (date) => dateFormatter.format(new Date(`${date}T00:00:00Z`));

  return (
    <section className={styles.signalsSection}>
      <header className={styles.sectionHeading}>
        <h3>{t("Latest signals")}</h3>
        <button type="button" className={styles.viewAll} onClick={onViewAll}>
          {t("View all")}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </header>

      <div className={styles.signalList}>
        {latestSignals.map((signal) => {
          const date = getSignalDateInfo(signal).value;
          return (
            <button
              type="button"
              key={signal.id}
              className={styles.signalRow}
              onClick={() => onOpenSignal(signal.id)}
            >
              <SignalIcon type={signal.type} />
              <span className={styles.signalCopy}>
                <strong>{getLocalizedValue(signal, "title", language)}</strong>
                <span>{getLocalizedValue(signal, "description", language)}</span>
              </span>
              {date && <time dateTime={date}>{formatDate(date)}</time>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
