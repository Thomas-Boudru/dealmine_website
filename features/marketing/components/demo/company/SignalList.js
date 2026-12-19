import { ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { SIGNAL_CATEGORY_LABELS } from "../../../utils/companySignals";
import SignalIcon from "./SignalIcon";

import technologyStyles from "../../../styles/demo/CompanyTechnologies.module.css";
import styles from "../../../styles/demo/CompanySignals.module.css";

export default function SignalList({ signals, selectedId, onSelect, formatDate }) {
  const { t } = useTranslation();
  const selectedRowRef = useRef(null);

  useEffect(() => {
    selectedRowRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <div className={`${technologyStyles.technologyList} ${styles.signalList}`} aria-label={t("Signal results")}>
      {signals.map((signal) => {
        const selected = signal.id === selectedId;
        return (
          <button
            ref={selected ? selectedRowRef : null}
            type="button"
            key={signal.id}
            className={`${technologyStyles.technologyRow} ${styles.signalRow} ${selected ? technologyStyles.technologyRowSelected : ""}`}
            aria-pressed={selected}
            onClick={() => onSelect(signal.id)}
          >
            <SignalIcon type={signal.type} />
            <span className={technologyStyles.technologyCopy}>
              <strong>{signal.title}</strong>
              <span>{signal.description}</span>
            </span>
            <span className={styles.signalMeta}>
              {signal.dateInfo.value && <time dateTime={signal.dateInfo.value}>{formatDate(signal.dateInfo.value)}</time>}
              <span>{t(SIGNAL_CATEGORY_LABELS[signal.category])}</span>
            </span>
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
