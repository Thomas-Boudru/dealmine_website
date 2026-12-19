import { ArrowLeft, ExternalLink, Info, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { DEPARTMENT_LABELS, getPersonSourceLabel } from "../../../utils/companyPeople";
import PersonAvatar from "./PersonAvatar";
import PersonContactInformation from "./PersonContactInformation";
import PersonInformationFreshness from "./PersonInformationFreshness";

import technologyStyles from "../../../styles/demo/CompanyTechnologies.module.css";
import styles from "../../../styles/demo/CompanyPeople.module.css";

const SOURCE_TYPE_LABELS = {
  "vendor-case-study": "Vendor case study",
  "company-publication": "Company publication",
  "company-report": "Company report",
  "professional-role-reference": "Professional role reference",
};

export default function PersonDetails({ company, person, formatDate, onClose }) {
  const { t } = useTranslation();
  const [feedback, setFeedback] = useState("");
  const formerPosition = person.roleStatus === "former" || person.formerRole === true;
  const showFeedback = (message) => setFeedback(t(message));

  const handleLookup = (type) => {
    showFeedback(
      type === "email"
        ? "Professional email lookup will be available in the full version of Dealmine."
        : "Professional phone lookup will be available in the full version of Dealmine.",
    );
  };

  return (
    <aside className={technologyStyles.detailPanel} aria-label={t("Person details")}>
      <button type="button" className={technologyStyles.mobileBack} onClick={onClose}>
        <ArrowLeft size={16} aria-hidden="true" />
        {t("Back to people list")}
      </button>
      <button type="button" className={technologyStyles.detailClose} onClick={onClose} aria-label={t("Close person details")}>
        <X size={19} aria-hidden="true" />
      </button>

      <header className={`${technologyStyles.detailHeader} ${styles.detailHeader}`}>
        <PersonAvatar name={person.name} imageUrl={person.profileImageUrl} large />
        <div>
          <h3>{person.name}</h3>
          <p className={styles.role}>{person.role}</p>
          <p>
            {person.companyName}
            {person.department && ` · ${t(DEPARTMENT_LABELS[person.department])}`}
          </p>
          {formerPosition && <small>{t("Former position")}</small>}
        </div>
      </header>

      <PersonInformationFreshness
        freshness={person.freshness}
        formatDate={formatDate}
        onRefresh={() => showFeedback("Information refresh will be available in the full version of Dealmine.")}
      />

      {feedback && <p className={styles.demoFeedback} role="status">{feedback}</p>}

      <PersonContactInformation
        email={person.professionalEmail}
        phone={person.professionalPhone}
        onLookup={handleLookup}
        lookupDisabled={formerPosition}
      />

      {person.linkedinUrl && (
        <section className={styles.detailSection}>
          <h4>{t("Professional profile")}</h4>
          <a className={styles.profileLink} href={person.linkedinUrl} target="_blank" rel="noreferrer" aria-label={t("Open LinkedIn profile for {{name}}", { name: person.name })}>
            <span className={styles.linkedinMark} aria-hidden="true">in</span>
            <span>{t("LinkedIn profile")}</span>
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        </section>
      )}

      {person.sources.length > 0 && (
        <section className={styles.detailSection}>
          <h4>{t("Sources")}</h4>
          {person.sources.map((source) => {
            const label = getPersonSourceLabel(company, source);
            const date = source.publishedAt || person.roleEvidenceDate;
            return (
              <a
                key={source.id}
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className={styles.sourceLink}
                aria-label={t("Open source from {{source}}", { source: label })}
              >
                <ExternalLink size={15} aria-hidden="true" />
                <span>
                  <strong>{label}</strong>
                  <small>{source.title || t(SOURCE_TYPE_LABELS[source.type] || "Professional role reference")}</small>
                </span>
                {date && <time dateTime={date}>{formatDate(date)}</time>}
              </a>
            );
          })}
        </section>
      )}

      {!person.currentRoleConfirmed && !formerPosition && (
        <p className={technologyStyles.evidenceNote}>
          <Info size={15} aria-hidden="true" />
          {t("Current position has not been independently confirmed.")}
        </p>
      )}
    </aside>
  );
}
