import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import styles from "../../../styles/demo/CompanyFinancials.module.css";

export default function FinancialTooltip({
  label,
  title,
  description,
  formula,
  interpretation,
  className = "",
  ariaLabel,
}) {
  const tooltipId = useId();
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ left: 0, top: 0 });

  useEffect(() => {
    if (!open) return undefined;

    function updatePosition() {
      const trigger = triggerRef.current;
      const tooltip = tooltipRef.current;

      if (!trigger || !tooltip) return;

      const triggerRect = trigger.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();
      const viewportPadding = 12;
      let left = triggerRect.left;
      let top = triggerRect.bottom + 8;

      left = Math.min(
        left,
        window.innerWidth - tooltipRect.width - viewportPadding,
      );
      left = Math.max(viewportPadding, left);

      if (top + tooltipRect.height > window.innerHeight - viewportPadding) {
        top = triggerRect.top - tooltipRect.height - 8;
      }

      setPosition({
        left,
        top: Math.max(viewportPadding, top),
      });
    }

    function handlePointerDown(event) {
      if (
        triggerRef.current?.contains(event.target) ||
        tooltipRef.current?.contains(event.target)
      ) {
        return;
      }

      setOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    const frame = window.requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`${styles.tooltipTrigger} ${className}`}
        aria-label={ariaLabel}
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onClick={() => setOpen(true)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        {label}
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            className={styles.financialTooltip}
            style={{ left: position.left, top: position.top }}
          >
            <strong>{title}</strong>
            {description && <p>{description}</p>}
            {formula && <p className={styles.tooltipFormula}>{formula}</p>}
            {interpretation && <p>{interpretation}</p>}
          </div>,
          document.body,
        )}
    </>
  );
}
