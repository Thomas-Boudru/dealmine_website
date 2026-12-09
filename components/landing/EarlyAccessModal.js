import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Building2,
  Check,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";

import ImmersiveModal from "../common/ImmersiveModal";
import styles from "../../styles/landing/EarlyAccessModal.module.css";
import { captureAnalyticsEvent } from "../../lib/analytics";

const INITIAL_VALUES = {
  fullName: "",
  email: "",
  companyName: "",
  website: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function submitEarlyAccessRequest(payload) {
  const response = await fetch("/api/early-access", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("EARLY_ACCESS_SUBMISSION_FAILED");
  }

  const result = await response.json();

  if (!result.ok) {
    throw new Error("EARLY_ACCESS_SUBMISSION_FAILED");
  }

  return result;
}

function validate(values, t) {
  const nextErrors = {};
  const fullName = values.fullName.trim();
  const email = values.email.trim();
  const companyName = values.companyName.trim();

  if (!fullName) {
    nextErrors.fullName = t("Please enter your full name.");
  } else if (fullName.length > 100) {
    nextErrors.fullName = t("Please use 100 characters or fewer.");
  }

  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    nextErrors.email = t("Please enter a valid email address.");
  }

  if (companyName.length > 120) {
    nextErrors.companyName = t("Please use 120 characters or fewer.");
  }

  return nextErrors;
}

function Field({
  id,
  icon: Icon,
  label,
  value,
  error,
  onChange,
  ...inputProps
}) {
  const errorId = `${id}-error`;

  return (
    <div className={styles.fieldGroup}>
      <label className={styles.srOnly} htmlFor={id}>
        {label}
      </label>

      <div className={`${styles.field} ${error ? styles.fieldInvalid : ""}`}>
        <Icon size={16} strokeWidth={1.7} aria-hidden="true" />

        <input
          id={id}
          value={value}
          onChange={onChange}
          placeholder={label}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
      </div>

      {error && (
        <p id={errorId} className={styles.fieldError} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function EarlyAccessModal({
  isOpen,
  view,
  onClose,
  onRequestEarlyAccess,
}) {
  const { t, i18n } = useTranslation();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    if (view === "login") {
      setStatus("idle");
      setErrors({});
    }
  }, [view]);

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));

    if (status === "error") setStatus("idle");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (status === "submitting") return;

    const nextErrors = validate(values, t);

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setStatus("idle");
      return;
    }

    setStatus("submitting");
    setErrors({});

    try {
      const result = await submitEarlyAccessRequest({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        companyName: values.companyName.trim() || null,
        language: i18n.resolvedLanguage || i18n.language || "en",
        website: values.website,
      });

      if (result.created) {
        captureAnalyticsEvent("early_access_submitted", {
          language: i18n.resolvedLanguage || i18n.language || "en",
          button_location: "early_access_modal",
        });
      }

      setStatus("success");
    } catch {
      captureAnalyticsEvent("early_access_failed", {
        language: i18n.resolvedLanguage || i18n.language || "en",
        button_location: "early_access_modal",
      });
      setStatus("error");
    }
  }

  const dialogTitle =
    view === "login" ? t("Private early access") : t("Get early access");

  return (
    <ImmersiveModal
      isOpen={isOpen}
      onClose={onClose}
      title={dialogTitle}
      size={view === "login" ? "compact" : "default"}
      contentKey={`${view}-${status === "success" ? "success" : "content"}`}
    >
      {view === "login" ? (
        <div className={styles.statePanel}>
          <span className={styles.stateIcon} aria-hidden="true">
            <LockKeyhole size={23} strokeWidth={1.6} />
          </span>

          <h3 className={styles.title} data-modal-autofocus tabIndex={-1}>
            {t("Private early access")}
          </h3>

          <p className={styles.description}>
            {t(
              "DealMine is currently in development. Access to the platform will initially be available to selected early users.",
            )}
          </p>

          <button
            type="button"
            className={styles.primaryButton}
            onClick={onRequestEarlyAccess}
          >
            {t("Request early access")}
            <ArrowRight size={17} strokeWidth={1.8} aria-hidden="true" />
          </button>

          <p className={styles.contactNote}>
            {t("Already in touch with us?")}{" "}
            <Link
              href="/contact"
              onClick={() => {
                captureAnalyticsEvent("contact_clicked", {
                  language: i18n.resolvedLanguage || i18n.language || "en",
                  button_location: "login_modal",
                });
                onClose();
              }}
            >
              {t("Contact us")}
            </Link>
          </p>
        </div>
      ) : status === "success" ? (
        <div className={styles.statePanel}>
          <span className={styles.stateIcon} aria-hidden="true">
            <Check size={22} strokeWidth={1.8} />
          </span>

          <h3 className={styles.title} data-modal-autofocus tabIndex={-1}>
            {t("You're on the list.")}
          </h3>

          <p className={styles.description}>
            {t(
              "Thank you for your interest in DealMine. We'll be in touch when early access becomes available.",
            )}
          </p>

          <div className={styles.demoPrompt}>
            <strong>{t("Want to discover DealMine sooner?")}</strong>
          </div>

          <a
            className={styles.primaryButton}
            href="https://cal.com/dealmine/discover-dealmine"
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              captureAnalyticsEvent("book_demo_clicked", {
                language: i18n.resolvedLanguage || i18n.language || "en",
                button_location: "early_access_success",
              })
            }
          >
            {t("Book a personal demo")}
            <ArrowRight size={17} strokeWidth={1.8} aria-hidden="true" />
          </a>
        </div>
      ) : (
        <div className={styles.formPanel}>
          <div className={styles.heading}>
            <h3 className={styles.title} data-modal-autofocus tabIndex={-1}>
              {t("Get early access")}
            </h3>

            <p className={styles.description}>
              {t(
                "Be among the first to try DealMine and discover a smarter way to explore your market.",
              )}
            </p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.honeypot} aria-hidden="true">
              <label htmlFor="early-access-website">Website</label>
              <input
                id="early-access-website"
                name="website"
                value={values.website}
                onChange={(event) => updateField("website", event.target.value)}
                autoComplete="off"
                tabIndex={-1}
              />
            </div>

            <Field
              id="early-access-name"
              icon={UserRound}
              label={t("Full name")}
              value={values.fullName}
              error={errors.fullName}
              onChange={(event) => updateField("fullName", event.target.value)}
              autoComplete="name"
              maxLength={101}
              required
            />

            <Field
              id="early-access-email"
              icon={Mail}
              label={t("Work email")}
              value={values.email}
              error={errors.email}
              onChange={(event) => updateField("email", event.target.value)}
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={255}
              required
            />

            <Field
              id="early-access-company"
              icon={Building2}
              label={t("Company name (optional)")}
              value={values.companyName}
              error={errors.companyName}
              onChange={(event) =>
                updateField("companyName", event.target.value)
              }
              autoComplete="organization"
              maxLength={121}
            />

            {status === "error" && (
              <p className={styles.submitError} role="alert">
                {t(
                  "We couldn't send your request yet. Please try again later.",
                )}
              </p>
            )}

            <button
              type="submit"
              className={styles.primaryButton}
              disabled={status === "submitting"}
            >
              {status === "submitting"
                ? t("Sending request...")
                : t("Request early access")}

              <ArrowRight size={17} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </form>

          <div className={styles.privacyNote}>
            <LockKeyhole size={14} strokeWidth={1.7} aria-hidden="true" />

            <p>
              {t("We'll only contact you about your early access request.")}{" "}
              <Link href="/privacy-policy" onClick={onClose}>
                {t("Privacy Policy")}
              </Link>
            </p>
          </div>
        </div>
      )}
    </ImmersiveModal>
  );
}
