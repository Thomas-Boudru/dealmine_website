import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ExternalLink,
  Factory,
  FileClock,
  Globe2,
  Info,
  Layers3,
  Network,
  Users,
} from "lucide-react";

import CompanyLogo from "./CompanyLogo";

import styles from "../../../styles/demo/SearchResults.module.css";

const SIGNAL_ICONS = {
  hiring: BriefcaseBusiness,
  business: Factory,
  technology: Layers3,
  contract: FileClock,
  relationship: Network,
};

export default function SearchResultDetails({
  result,
  matchHeading,
  onBackToResults,
  onViewCompany,
}) {
  const { t, i18n } = useTranslation();

  const formatDate = (date) =>
    date && /^\d{4}$/.test(date)
      ? date
      : date && /^\d{4}-\d{2}$/.test(date)
        ? new Intl.DateTimeFormat(i18n.resolvedLanguage || "en", {
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          }).format(new Date(`${date}-01T00:00:00Z`))
        : date
          ? new Intl.DateTimeFormat(i18n.resolvedLanguage || "en", {
              day: "numeric",
              month: "short",
              year: "numeric",
              timeZone: "UTC",
            }).format(new Date(`${date}T00:00:00Z`))
          : null;

  const validSourceUrl = (url) => /^https?:\/\//i.test(url || "");

  const evidenceDate = result.signals.find((item) => item.date)?.date || null;

  return (
    <section className={styles.details} aria-label={result.name}>
      <button
        type="button"
        className={styles.mobileResultsBack}
        onClick={onBackToResults}
      >
        <ArrowLeft size={16} />
        {t("Back to results")}
      </button>

      <header className={styles.detailHeader}>
        <CompanyLogo result={result} size="detail" />

        <div className={styles.detailIdentity}>
          <h3>{result.name}</h3>
          <p>
            {t(result.industry)}
            {result.location ? ` · ${t(result.location)}` : ""}
          </p>

          <div className={styles.detailMeta}>
            {result.employeeRange && (
              <span>
                <Users size={14} />
                {t(result.employeeRange)}
              </span>
            )}
            {result.organization && (
              <span>
                <Building2 size={14} />
                {result.organization}
              </span>
            )}
            {result.website && (
              <span>
                <Globe2 size={14} />
                {result.website}
              </span>
            )}
          </div>
        </div>
      </header>

      {result.score !== null && result.score !== undefined && (
        <div className={styles.relevance} data-score-tone={result.scoreTone}>
          <div className={styles.relevanceValue}>
            {result.score}<small>/100</small>
          </div>
          <div className={styles.relevanceMeasure}>
            <span>
              {t("Relevance score")}
              {result.scoreType === "illustrative" && (
                <small>{t("Illustrative demonstration score")}</small>
              )}
            </span>
            <div
              className={styles.scoreTrack}
              role="progressbar"
              aria-label={t("Relevance score")}
              aria-valuenow={result.score}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${result.score}%` }} />
            </div>
          </div>
        </div>
      )}

      <section className={styles.matchReason}>
        <h4>{t(matchHeading)}</h4>
        <p>{t(result.matchExplanation)}</p>
      </section>

      {result.kind === "contract" && result.contract && (
        <section className={styles.contextSection}>
          <h4>{t("Contract details")}</h4>
          <dl className={styles.factGrid}>
            <div>
              <dt>{t("Contracting authority")}</dt>
              <dd>{result.name}</dd>
            </div>
            <div>
              <dt>{t("Contract title")}</dt>
              <dd>{result.contract.title}</dd>
            </div>
            {result.contract.incumbentSuppliers?.length > 0 && (
              <div>
                <dt>{t("Incumbent suppliers")}</dt>
                <dd>{result.contract.incumbentSuppliers.join(", ")}</dd>
              </div>
            )}
            {result.contract.reportedEndDate && (
              <div>
                <dt>{t("Reported contract end date")}</dt>
                <dd>{formatDate(result.contract.reportedEndDate)}</dd>
              </div>
            )}
            {result.contract.renewalStatus && (
              <div>
                <dt>{t("Renewal status")}</dt>
                <dd>
                  {result.contract.renewalStatus === "unknown"
                    ? t("Unknown — renewal and extension options not verified")
                    : t(result.contract.renewalStatus)}
                </dd>
              </div>
            )}
          </dl>
        </section>
      )}

      {result.kind === "relationship" && result.relationship && (
        <section className={styles.contextSection}>
          <h4>{t("Documented relationship")}</h4>
          <dl className={styles.factGrid}>
            <div>
              <dt>{t("Customer")}</dt>
              <dd>{result.name}</dd>
            </div>
            <div>
              <dt>{t("Supplier")}</dt>
              <dd>{result.relationship.supplier}</dd>
            </div>
            {evidenceDate && (
              <div>
                <dt>{t("Evidence date")}</dt>
                <dd>{formatDate(evidenceDate)}</dd>
              </div>
            )}
            <div>
              <dt>{t("Relationship status")}</dt>
              <dd>
                {result.relationship.status ===
                "historical_evidence_current_status_unknown"
                  ? t("Historical evidence — current status unknown")
                  : t(result.relationship.status)}
              </dd>
            </div>
          </dl>
        </section>
      )}

      {result.technologies.length > 0 && (
        <section className={styles.contextSection}>
          <h4>{t("Technologies")}</h4>
          <div className={styles.tagList}>
            {result.technologies.map((technology) => (
              <span key={technology}>{technology}</span>
            ))}
          </div>
        </section>
      )}

      {result.kind === "company" && result.potentialOpportunities.length > 0 && (
        <section className={styles.contextSection}>
          <h4>{t("Potential commercial opportunities")}</h4>
          <div className={styles.tagList}>
            {result.potentialOpportunities.map((opportunity) => (
              <span key={opportunity}>{t(opportunity)}</span>
            ))}
          </div>
        </section>
      )}

      {(result.projectStatus || result.plannedGoLive) && (
        <section className={styles.projectNote}>
          <CalendarDays size={15} />
          <span>
            {result.projectStatus && t(result.projectStatus)}
            {result.projectStatus && result.plannedGoLive ? " · " : ""}
            {result.plannedGoLive &&
              t("Planned go-live: {{date}}", {
                date: formatDate(result.plannedGoLive),
              })}
          </span>
        </section>
      )}

      <section className={styles.signals}>
        <h4>{t("Detected signals")}</h4>

        <div className={styles.signalList}>
          {result.signals.map((item) => {
            const Icon = SIGNAL_ICONS[item.type] || Layers3;

            return (
              <article key={item.id} className={styles.signalItem}>
                <span className={styles.signalIcon} aria-hidden="true">
                  <Icon size={18} strokeWidth={1.6} />
                </span>
                <span className={styles.signalText}>
                  <strong>{t(item.title)}</strong>
                  <span>{t(item.description)}</span>
                </span>
                <span className={styles.signalSource}>
                  {item.sourceName && <span>{item.sourceName}</span>}
                  {item.sourceName && item.date && (
                    <span aria-hidden="true">·</span>
                  )}
                  {item.date && <span>{formatDate(item.date)}</span>}
                  {validSourceUrl(item.sourceUrl) && (
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={t("Open source")}
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                </span>
              </article>
            );
          })}
        </div>
      </section>

      <footer className={styles.detailFooter}>
        <button
          type="button"
          className={styles.profileButton}
          disabled={!onViewCompany}
          onClick={() => onViewCompany?.(result.id)}
          title={
            !onViewCompany
              ? t("Company profiles are not available in this demonstration yet.")
              : undefined
          }
        >
          {t("View company profile")}
          <ArrowRight size={17} />
        </button>

        <p className={styles.illustrativeNote}>
          <Info size={14} />
          {t("Illustrative data for demonstration only.")}
        </p>
      </footer>
    </section>
  );
}
