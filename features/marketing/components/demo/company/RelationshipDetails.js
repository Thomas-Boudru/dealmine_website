import { ArrowLeft, ChevronRight, ExternalLink, FileText, Info, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { RELATIONSHIP_TYPE_LABELS } from "../../../utils/companyRelationships";
import { getLocalizedValue } from "../../../utils/companyTechnologies";
import RelationshipLogo from "./RelationshipLogo";

import technologyStyles from "../../../styles/demo/CompanyTechnologies.module.css";
import styles from "../../../styles/demo/CompanyRelationships.module.css";

const SOURCE_TYPE_LABELS = {
  "vendor-case-study": "Vendor case study",
  "company-publication": "Company publication",
  "company-report": "Company report",
};

function sourceLabel(source, relationship) {
  if (source.publisher) return source.publisher;
  if (source.url) return new URL(source.url).hostname.replace(/^www\./, "");
  return relationship.companyName;
}

export default function RelationshipDetails({
  relationship,
  language,
  onClose,
  onOpenTechnology,
  onOpenEngagement,
  onOpenSignal,
  formatDate,
}) {
  const { t } = useTranslation();
  const facts = [
    [
      t("Relationship"),
      t(RELATIONSHIP_TYPE_LABELS[relationship.type] || "Documented relationship"),
    ],
    relationship.service ? [t("Service"), relationship.service] : null,
    relationship.scope
      ? [t("Business scope"), relationship.scope === "group" ? t("Group") : relationship.scope]
      : null,
    relationship.lastDocumented
      ? [t("Last documented"), formatDate(relationship.lastDocumented)]
      : null,
  ].filter(Boolean);

  return (
    <aside className={technologyStyles.detailPanel} aria-label={t("Relationship details")}>
      <button type="button" className={technologyStyles.mobileBack} onClick={onClose}>
        <ArrowLeft size={16} aria-hidden="true" />
        {t("Back to relationship list")}
      </button>

      <button
        type="button"
        className={technologyStyles.detailClose}
        onClick={onClose}
        aria-label={t("Close relationship details")}
      >
        <X size={19} aria-hidden="true" />
      </button>

      <header className={technologyStyles.detailHeader}>
        <RelationshipLogo name={relationship.companyName} large />
        <div>
          <h3>{relationship.companyName}</h3>
          <p>{t(RELATIONSHIP_TYPE_LABELS[relationship.type] || "Documented relationship")}</p>
        </div>
      </header>

      <p className={technologyStyles.detailDescription}>{relationship.service}</p>

      <dl className={technologyStyles.detailFacts}>
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {relationship.relatedTechnologies.length > 0 && (
        <section className={technologyStyles.detailSection}>
          <h4>{t("Related technologies")}</h4>
          <div className={styles.technologyTags}>
            {relationship.relatedTechnologies.map((technology) => (
              <button
                type="button"
                key={technology.id}
                onClick={() => onOpenTechnology(technology.id)}
              >
                {technology.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {relationship.relatedEngagements.length > 0 && (
        <section className={technologyStyles.detailSection}>
          <h4>{t("Related contracts & projects")}</h4>
          {relationship.relatedEngagements.map((engagement) => (
            <button
              type="button"
              className={`${technologyStyles.relatedSignal} ${styles.relatedEngagementButton}`}
              key={engagement.id}
              onClick={() => onOpenEngagement(engagement.id)}
            >
              <span><FileText size={17} aria-hidden="true" /></span>
              <div>
                <strong>{engagement.title}</strong>
                <small className={styles.engagementMeta}>
                  {t("Documented private engagement")}
                  {engagement.documentedDate && ` · ${formatDate(engagement.documentedDate)}`}
                </small>
              </div>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ))}
        </section>
      )}

      {relationship.relatedSignals.length > 0 && (
        <section className={technologyStyles.detailSection}>
          <h4>{t("Related signals")}</h4>
          {relationship.relatedSignals.map((signal) => (
            <button
              type="button"
              className={`${technologyStyles.relatedSignal} ${styles.relatedEngagementButton}`}
              key={signal.id}
              onClick={() => onOpenSignal(signal.id)}
            >
              <span><FileText size={17} aria-hidden="true" /></span>
              <div>
                <strong>{getLocalizedValue(signal, "title", language)}</strong>
                {signal.date && <time dateTime={signal.date}>{formatDate(signal.date)}</time>}
              </div>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ))}
        </section>
      )}

      {relationship.sources.length > 0 && (
        <section className={technologyStyles.detailSection}>
          <h4>{t("Sources")}</h4>
          {relationship.sources.map((source) => (
            <a
              key={source.id}
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className={technologyStyles.sourceLink}
              aria-label={t("Open source from {{source}}", {
                source: sourceLabel(source, relationship),
              })}
            >
              <ExternalLink size={15} aria-hidden="true" />
              <span>
                <strong>{sourceLabel(source, relationship)}</strong>
                <small>{source.title || t(SOURCE_TYPE_LABELS[source.type] || "Source")}</small>
              </span>
            </a>
          ))}
        </section>
      )}

      {!relationship.activeContractConfirmed && (
        <p className={technologyStyles.evidenceNote}>
          <Info size={15} aria-hidden="true" />
          {t("Current commercial relationship is not independently confirmed.")}
        </p>
      )}
    </aside>
  );
}
