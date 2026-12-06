import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

import styles from "../../styles/common/ImmersiveModal.module.css";

const TRANSITION_DURATION = 420;

function getFocusableElements(container) {
  if (!container) return [];

  return Array.from(
    container.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => !element.hasAttribute("hidden"));
}

export default function ImmersiveModal({
  isOpen,
  onClose,
  title,
  size = "default",
  contentKey,
  children,
}) {
  const { t } = useTranslation();
  const generatedTitleId = useId();
  const titleId = `immersive-modal-${generatedTitleId.replace(/:/g, "")}`;
  const dialogRef = useRef(null);
  const restoreFocusRef = useRef(null);
  const scrollPositionRef = useRef(0);
  const [isMounted, setIsMounted] = useState(false);
  const [isRendered, setIsRendered] = useState(isOpen);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      return undefined;
    }

    const timeout = window.setTimeout(
      () => setIsRendered(false),
      TRANSITION_DURATION,
    );

    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    restoreFocusRef.current = document.activeElement;
    scrollPositionRef.current = window.scrollY;

    const body = document.body;
    const pageRoot = document.getElementById("__next");
    const originalBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };

    body.style.position = "fixed";
    body.style.top = `-${scrollPositionRef.current}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    pageRoot?.setAttribute("inert", "");

    const focusFrame = window.requestAnimationFrame(() => {
      const preferredTarget = dialogRef.current?.querySelector(
        "[data-modal-autofocus]",
      );
      const firstTarget = getFocusableElements(dialogRef.current)[0];

      (preferredTarget || firstTarget || dialogRef.current)?.focus({
        preventScroll: true,
      });
    });

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements = getFocusableElements(dialogRef.current);

      if (!focusableElements.length) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleKeyDown);
      pageRoot?.removeAttribute("inert");

      Object.assign(body.style, originalBodyStyles);
      window.scrollTo({
        top: scrollPositionRef.current,
        left: 0,
        behavior: "auto",
      });

      restoreFocusRef.current?.focus?.({ preventScroll: true });
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !contentKey) return undefined;

    const focusFrame = window.requestAnimationFrame(() => {
      dialogRef.current
        ?.querySelector("[data-modal-autofocus]")
        ?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(focusFrame);
  }, [contentKey, isOpen]);

  if (!isMounted || !isRendered) return null;

  return createPortal(
    <div
      className={`${styles.layer} ${isOpen ? styles.layerOpen : ""}`}
      aria-hidden={!isOpen}
    >
      <div className={styles.background} aria-hidden="true" />

      <div
        className={styles.viewport}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <section
          ref={dialogRef}
          className={`${styles.card} ${
            size === "compact" ? styles.cardCompact : ""
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
        >
          <div className={styles.reflection} aria-hidden="true" />

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label={t("Close")}
          >
            <X size={15} strokeWidth={2.4} aria-hidden="true" />
          </button>

          <div className={styles.content}>
            <h2 id={titleId} className={styles.srOnly}>
              {title}
            </h2>

            {children}
          </div>
        </section>
      </div>
    </div>,
    document.body,
  );
}
