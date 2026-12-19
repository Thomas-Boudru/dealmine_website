import { ArrowLeft, ChevronRight, ExternalLink, FileText, Info, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { ENGAGEMENT_TYPE_LABELS } from "../../../utils/companyEngagements";
import { RELATIONSHIP_TYPE_LABELS } from "../../../utils/companyRelationships";
import {
  BUYING_INTENT_LABELS,
  getSignalSourceLabel,
  SIGNAL_CATEGORY_LABELS,
} from "../../../utils/companySignals";
import { getLocalizedValue } from "../../../utils/companyTechnologies";
import RelationshipLogo from "./RelationshipLogo";
import SignalIcon from "./SignalIcon";

import technologyStyles from "../../../styles/demo/CompanyTechnologies.module.css";
import relationshipStyles from "../../../styles/demo/CompanyRelationships.module.css";
import styles from "../../../styles/demo/CompanySignals.module.css";

const SOURCE_TYPE_LABELS = {
  "vendor-case-study": "Vendor case study",
  "company-publication": "Company publication",
  "company-report": "Company report",
  "contract-award": "Contract award notice",
  "job-posting": "Job posting",
};

function displayValue(value, t) {
  if (Array.isArray(value)) return value.join(", ");
  if (value === "group") return t("Group");
  return value;
}

export default function SignalDetails({
  company,
  signal,
  language,
  formatDate,
  onClose,
  onOpenTechnology,
  onOpenRelationship,
  onOpenEngagement,
}) {
  const { t } = useTranslation();
  const businessDomain = signal.businessDomains || signal.businessDomain;
  const jobTitle = signal.jobTitles || signal.jobTitle;
  const department = signal.departments || signal.department;
  const location = signal.locations || signal.location;
  const vacancyCount =
    signal.documentedVacancies ?? signal.vacancyCount ?? signal.numberOfVacancies;
  const facts = [
    [t("Category"), t(SIGNAL_CATEGORY_LABELS[signal.category])],
    jobTitle ? [t("Job title"), displayValue(jobTitle, t)] : null,
    department ? [t("Department"), displayValue(department, t)] : null,
    location ? [t("Location"), displayValue(location, t)] : null,
    signal.employmentType ? [t("Employment type"), displayValue(signal.employmentType, t)] : null,
    Number.isFinite(vacancyCount)
      ? [t("Documented vacancies"), new Intl.NumberFormat(language).format(vacancyCount)]
      : null,
    businessDomain ? [t("Business domain"), displayValue(businessDomain, t)] : null,
    signal.scope ? [t("Business scope"), displayValue(signal.scope, t)] : null,
    signal.dateInfo.value ? [t(signal.dateInfo.label), formatDate(signal.dateInfo.value)] : null,
    signal.detectedAt && signal.dateInfo.kind !== "detection"
      ? [t("Detected date"), formatDate(signal.detectedAt)]
      : null,
    signal.buyingIntent
      ? [t("Buying intent"), t(BUYING_INTENT_LABELS[signal.buyingIntent] || signal.buyingIntent)]
      : null,
  ].filter(Boolean);
  const implications = Array.isArray(signal.commercialImplications)
    ? signal.commercialImplications
    : signal.commercialImplications
      ? [signal.commercialImplications]
      : [];

  return (
    <aside className={technologyStyles.detailPanel} aria-label={t("Signal details")}>
      <button type="button" className={technologyStyles.mobileBack} onClick={onClose}>
        <ArrowLeft size={16} aria-hidden="true" />
        {t("Back to signal list")}
      </button>
      <button type="button" className={technologyStyles.detailClose} onClick={onClose} aria-label={t("Close signal details")}>
        <X size={19} aria-hidden="true" />
      </button>

      <header className={`${technologyStyles.detailHeader} ${styles.detailHeader}`}>
        <SignalIcon type={signal.type} large />
        <div>
          <h3>{signal.title}</h3>
          <p>
            {t(SIGNAL_CATEGORY_LABELS[signal.category])}
            {signal.dateInfo.value && ` · ${formatDate(signal.dateInfo.value)}`}
          </p>
        </div>
      </header>

      <p className={technologyStyles.detailDescription}>{signal.description}</p>

      <dl className={technologyStyles.detailFacts}>
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {implications.length > 0 && (
        <section className={technologyStyles.detailSection}>
          <h4>{t("Potential business implications")}</h4>
          <div className={styles.implications}>
            {implications.map((implication, index) => (
              <p key={`${signal.id}-implication-${index}`}>
                {typeof implication === "string" ? implication : implication.text || implication.description}
              </p>
            ))}
          </div>
          {signal.buyingIntent !== "confirmed" && (
            <p className={styles.interpretationNote}>
              <Info size={14} aria-hidden="true" />
              {t("AI-generated interpretation. No purchasing intention has been confirmed.")}
            </p>
          )}
        </section>
      )}

      {signal.relatedTechnologies.length > 0 && (
        <section className={technologyStyles.detailSection}>
          <h4>{t("Related technologies")}</h4>
          <div className={relationshipStyles.technologyTags}>
            {signal.relatedTechnologies.map((technology) => (
              <button type="button" key={technology.id} onClick={() => onOpenTechnology(technology.id)}>
                {technology.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {signal.relatedRelationships.length > 0 && (
        <section className={technologyStyles.detailSection}>
          <h4>{t("Related relationships")}</h4>
          {signal.relatedRelationships.map((relationship) => (
            <button type="button" className={styles.relatedEntity} key={relationship.id} onClick={() => onOpenRelationship(relationship.id)}>
              <RelationshipLogo name={relationship.companyName} />
              <span>
                <strong>{relationship.companyName}</strong>
                <small>{t(RELATIONSHIP_TYPE_LABELS[relationship.type] || "Documented relationship")}</small>
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ))}
        </section>
      )}

      {signal.relatedEngagements.length > 0 && (
        <section className={technologyStyles.detailSection}>
          <h4>{t("Related contracts & projects")}</h4>
          {signal.relatedEngagements.map((engagement) => (
            <button type="button" className={styles.relatedEntity} key={engagement.id} onClick={() => onOpenEngagement(engagement.id)}>
              <span className={styles.projectIcon}><FileText size={17} aria-hidden="true" /></span>
              <span>
                <strong>{getLocalizedValue(engagement, "title", language)}</strong>
                <small>{t(ENGAGEMENT_TYPE_LABELS[engagement.recordType] || "Contract or project")}</small>
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ))}
        </section>
      )}

      {signal.sources.length > 0 && (
        <section className={technologyStyles.detailSection}>
          <h4>{t("Sources")}</h4>
          {signal.sources.map((source) => {
            const label = getSignalSourceLabel(company, signal, source);
            return (
              <a
                key={source.id}
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className={`${technologyStyles.sourceLink} ${styles.sourceLink}`}
                aria-label={t("Open source from {{source}}", { source: label })}
              >
                <ExternalLink size={15} aria-hidden="true" />
                <span>
                  <strong>{label}</strong>
                  <small>{source.title || t(SOURCE_TYPE_LABELS[source.type] || "Source")}</small>
                </span>
                {source.publishedAt && <time dateTime={source.publishedAt}>{formatDate(source.publishedAt)}</time>}
              </a>
            );
          })}
        </section>
      )}

      {signal.buyingIntent === "not-confirmed" && (
        <p className={technologyStyles.evidenceNote}>
          <Info size={15} aria-hidden="true" />
          {t("This documented signal does not confirm a purchasing intention.")}
        </p>
      )}
    </aside>
  );
}
