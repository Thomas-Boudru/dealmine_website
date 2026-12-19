import { Mail, Phone, Search } from "lucide-react";
import { useTranslation } from "react-i18next";

import styles from "../../../styles/demo/CompanyPeople.module.css";

function contactValue(record) {
  if (!record) return null;
  return typeof record === "string" ? record : record.value || null;
}

function contactStatus(record, t) {
  if (!record) return t("Not searched yet");
  if (typeof record === "string") return record;
  if (record.value) return record.value;
  const labels = {
    searching: "Searching...",
    "not-found": "Not found",
    unverified: "Unverified",
    "verification-failed": "Verification failed",
    "lookup-failed": "Lookup failed",
  };
  return t(labels[record.lookupStatus] || "Not searched yet");
}

function ContactRow({ type, record, onLookup, lookupDisabled }) {
  const { t } = useTranslation();
  const isEmail = type === "email";
  const Icon = isEmail ? Mail : Phone;
  const value = contactValue(record);

  return (
    <div className={styles.contactRow}>
      <Icon size={18} aria-hidden="true" />
      <span className={styles.contactCopy}>
        <strong>{t(isEmail ? "Professional email" : "Professional phone")}</strong>
        <span>{contactStatus(record, t)}</span>
      </span>
      {!value && !lookupDisabled && (
        <button type="button" onClick={() => onLookup(type)}>
          <Search size={15} aria-hidden="true" />
          {t(isEmail ? "Find email" : "Find phone")}
        </button>
      )}
    </div>
  );
}

export default function PersonContactInformation({ email, phone, onLookup, lookupDisabled = false }) {
  const { t } = useTranslation();
  return (
    <section className={styles.detailSection}>
      <h4>{t("Contact information")}</h4>
      <ContactRow type="email" record={email} onLookup={onLookup} lookupDisabled={lookupDisabled} />
      <ContactRow type="phone" record={phone} onLookup={onLookup} lookupDisabled={lookupDisabled} />
    </section>
  );
}
