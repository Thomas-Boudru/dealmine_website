import { ArrowLeft, ChevronRight, ExternalLink, FileText, Info, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { getLocalizedValue } from "../../../utils/companyTechnologies";
import TechnologyLogo from "./TechnologyLogo";

import styles from "../../../styles/demo/CompanyTechnologies.module.css";

const SOURCE_TYPE_LABELS = {
  "vendor-case-study": "Vendor case study",
  "company-publication": "Company publication",
  "company-report": "Company report",
};

function sourceLabel(source, technology) {
  if (source.publisher) return source.publisher;
  const host = source.url ? new URL(source.url).hostname.replace(/^www\./, "") : null;
  return host || technology.name;
}

export default function TechnologyDetails({ technology, language, onClose, formatDate, onOpenSignal }) {
  const { t } = useTranslation();
  const facts = [
    technology.vendors.length
      ? [t("Vendor"), technology.vendors.join(", ")]
      : null,
    technology.implementationPartners.length
      ? [t("Implementation partner"), technology.implementationPartners.join(", ")]
      : null,
    technology.scope
      ? [t("Business scope"), technology.scope === "group" ? t("Group") : technology.scope]
      : null,
    technology.lastDocumented
      ? [t("Last documented"), formatDate(technology.lastDocumented)]
      : null,
  ].filter(Boolean);

  return (
    <aside className={styles.detailPanel} aria-label={t("Technology details")}>
      <button type="button" className={styles.mobileBack} onClick={onClose}>
        <ArrowLeft size={16} aria-hidden="true" />
        {t("Back to technology list")}
      </button>

      <button type="button" className={styles.detailClose} onClick={onClose} aria-label={t("Close technology details")}>
        <X size={19} aria-hidden="true" />
      </button>

      <header className={styles.detailHeader}>
        <TechnologyLogo name={technology.name} large />
        <div>
          <h3>{technology.name}</h3>
          <p>{t(technology.category)}</p>
        </div>
      </header>

      <p className={styles.detailDescription}>{technology.description}</p>

      {facts.length > 0 && (
        <dl className={styles.detailFacts}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {technology.relatedSignals.length > 0 && (
        <section className={styles.detailSection}>
          <h4>{t("Related signals")}</h4>
          {technology.relatedSignals.map((signal) => (
            <button type="button" className={styles.relatedSignal} key={signal.id} onClick={() => onOpenSignal(signal.id)}>
              <span><FileText size={17} aria-hidden="true" /></span>
              <div>
                <strong>{getLocalizedValue(signal, "title", language)}</strong>
                <time dateTime={signal.date}>{formatDate(signal.date)}</time>
              </div>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ))}
        </section>
      )}

      {technology.sources.length > 0 && (
        <section className={styles.detailSection}>
          <h4>{t("Sources")}</h4>
          {technology.sources.map((source) => (
            <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className={styles.sourceLink}>
              <ExternalLink size={15} aria-hidden="true" />
              <span>
                <strong>{sourceLabel(source, technology)}</strong>
                <small>{source.title || t(SOURCE_TYPE_LABELS[source.type] || "Source")}</small>
              </span>
            </a>
          ))}
        </section>
      )}

      {!technology.currentUseConfirmed && (
        <p className={styles.evidenceNote}>
          <Info size={15} aria-hidden="true" />
          {t("Current usage is not independently confirmed.")}
        </p>
      )}
    </aside>
  );
}
