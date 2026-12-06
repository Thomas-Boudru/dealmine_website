import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import styles from "../../../styles/demo/MonitoringDemo.module.css";

export default function MonitoringSelect({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const selectedOption = options.find((option) => option.value === value) || options[0];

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

  function chooseOption(nextValue) {
    onChange(nextValue);
    setOpen(false);
  }

  return (
    <div className={styles.monitorSelect} ref={containerRef}>
      <button
        type="button"
        className={styles.monitorSelectTrigger}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{selectedOption?.label}</span>
        <ChevronDown
          className={open ? styles.monitorSelectChevronOpen : ""}
          size={14}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className={styles.monitorSelectMenu} role="listbox" aria-label={label}>
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <button
                type="button"
                role="option"
                aria-selected={selected}
                className={selected ? styles.monitorSelectOptionSelected : ""}
                key={option.value}
                onClick={() => chooseOption(option.value)}
              >
                <span>{option.label}</span>
                {selected && <Check size={13} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
