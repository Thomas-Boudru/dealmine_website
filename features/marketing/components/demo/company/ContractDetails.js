import { ArrowLeft, ChevronRight, ExternalLink, FileText, Info, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import ContractTimeline from "./ContractTimeline";
import RelationshipLogo from "./RelationshipLogo";
import { getLocalizedValue } from "../../../utils/companyTechnologies";

import technologyStyles from "../../../styles/demo/CompanyTechnologies.module.css";
import relationshipStyles from "../../../styles/demo/CompanyRelationships.module.css";
import styles from "../../../styles/demo/CompanyContracts.module.css";

const SOURCE_TYPE_LABELS = {
  "vendor-case-study": "Vendor case study",
  "company-publication": "Company publication",
  "company-report": "Company report",
  "contract-award": "Contract award notice",
};

function sourceLabel(source, engagement) {
  if (source.publisher) return source.publisher;
  if (source.url) return new URL(source.url).hostname.replace(/^www\./, "");
  return engagement.providerName || engagement.customerName;
}

export default function ContractDetails({
  engagement,
  language,
  onClose,
  onOpenRelationship,
  onOpenTechnology,
  onOpenSignal,
  formatDate,
}) {
  const { t } = useTranslation();
  const relatedRelationship = engagement.relatedRelationships[0];
  const facts = [
    engagement.customerName
      ? { label: t("Customer"), value: engagement.customerName }
      : null,
    engagement.providerName
      ? {
          label: t("Provider"),
          value: engagement.providerName,
          onClick: relatedRelationship
            ? () => onOpenRelationship(relatedRelationship.id)
            : null,
        }
      : null,
    engagement.service ? { label: t("Service"), value: engagement.service } : null,
    engagement.scope
      ? {
          label: t("Business scope"),
          value: engagement.scope === "group" ? t("Group") : engagement.scope,
        }
      : null,
    engagement.lastDocumented
      ? {
          label: t("Last documented"),
          value: formatDate(engagement.lastDocumented),
        }
      : null,
  ].filter(Boolean);

  return (
    <aside className={technologyStyles.detailPanel} aria-label={t("Contract or project details")}>
      <button type="button" className={technologyStyles.mobileBack} onClick={onClose}>
        <ArrowLeft size={16} aria-hidden="true" />
        {t("Back to contracts and projects list")}
      </button>

      <button
        type="button"
        className={technologyStyles.detailClose}
        onClick={onClose}
        aria-label={t("Close contract or project details")}
      >
        <X size={19} aria-hidden="true" />
      </button>

      <header className={technologyStyles.detailHeader}>
        <RelationshipLogo name={engagement.providerName || engagement.customerName} large />
        <div>
          <h3>{engagement.title}</h3>
          <p>{t(engagement.typeLabel)}</p>
        </div>
      </header>

      {engagement.service && (
        <p className={technologyStyles.detailDescription}>{engagement.service}</p>
      )}

      {facts.length > 0 && (
        <dl className={technologyStyles.detailFacts}>
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>
                {fact.onClick ? (
                  <button type="button" className={styles.metadataLink} onClick={fact.onClick}>
                    {fact.value}
                  </button>
                ) : (
                  fact.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <ContractTimeline
        startDate={engagement.startDate}
        endDate={engagement.endDate || engagement.estimatedExpiryDate}
        estimated={!engagement.endDate && Boolean(engagement.estimatedExpiryDate)}
        formatDate={formatDate}
      />

      {engagement.relatedTechnologies.length > 0 && (
        <section className={technologyStyles.detailSection}>
          <h4>{t("Related technologies")}</h4>
          <div className={relationshipStyles.technologyTags}>
            {engagement.relatedTechnologies.map((technology) => (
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

      {engagement.relatedSignals.length > 0 && (
        <section className={technologyStyles.detailSection}>
          <h4>{t("Related signals")}</h4>
          {engagement.relatedSignals.map((signal) => (
            <button
              type="button"
              className={`${technologyStyles.relatedSignal} ${styles.relatedSignalButton}`}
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

      {engagement.sources.length > 0 && (
        <section className={technologyStyles.detailSection}>
          <h4>{t("Sources")}</h4>
          {engagement.sources.map((source) => (
            <a
              key={source.id}
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className={technologyStyles.sourceLink}
              aria-label={t("Open source from {{source}}", {
                source: sourceLabel(source, engagement),
              })}
            >
              <ExternalLink size={15} aria-hidden="true" />
              <span>
                <strong>{sourceLabel(source, engagement)}</strong>
                <small>{source.title || t(SOURCE_TYPE_LABELS[source.type] || "Source")}</small>
              </span>
            </a>
          ))}
        </section>
      )}

      {!engagement.contractVerified &&
        engagement.filterCategory === "private-engagements" && (
          <p className={technologyStyles.evidenceNote}>
            <Info size={15} aria-hidden="true" />
            {t("Contractual terms are not publicly confirmed.")}
          </p>
        )}
    </aside>
  );
}
