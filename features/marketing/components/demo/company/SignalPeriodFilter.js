import { CalendarDays, Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SIGNAL_PERIODS } from "../../../utils/companySignals";
import styles from "../../../styles/demo/CompanySignals.module.css";

export default function SignalPeriodFilter({ value, onChange }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const selectedPeriod = SIGNAL_PERIODS.find((period) => period.id === value) || SIGNAL_PERIODS[0];

  useEffect(() => {
    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function choosePeriod(periodId) {
    onChange(periodId);
    setOpen(false);
  }

  return (
    <div className={styles.periodFilter} ref={containerRef}>
      <button
        type="button"
        className={styles.periodTrigger}
        aria-label={t("Filter signals by period")}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <CalendarDays size={16} aria-hidden="true" />
        <span>{t(selectedPeriod.label)}</span>
        <ChevronDown className={open ? styles.periodChevronOpen : ""} size={14} aria-hidden="true" />
      </button>

      {open && (
        <div className={styles.periodMenu} role="listbox" aria-label={t("Filter signals by period")}>
          {SIGNAL_PERIODS.map((period) => {
            const selected = period.id === value;
            return (
              <button
                type="button"
                role="option"
                aria-selected={selected}
                className={selected ? styles.periodOptionSelected : ""}
                key={period.id}
                onClick={() => choosePeriod(period.id)}
              >
                <span>{t(period.label)}</span>
                {selected && <Check size={13} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
