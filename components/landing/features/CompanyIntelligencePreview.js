import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import companyProfileData from "../../../data/demo/companyProfiles.json";
import { getRelationshipLogo } from "../../../lib/companyRelationships";
import { getTechnologyLogo } from "../../../lib/companyTechnologies";
import {
  clampScore,
  getFinancialHealthTone,
  hasFinancialValue,
} from "../../../lib/financials";
import RelationshipLogo from "../../demo/company/RelationshipLogo";
import TechnologyLogo from "../../demo/company/TechnologyLogo";
import styles from "../../../styles/landing/features/CompanyIntelligencePreview.module.css";

const CARD_DELAYS = [180, 340, 500, 660];

function uniqueRelationships(relationships) {
  const organizations = new Map();
  relationships.forEach((relationship) => {
    const key = relationship.companyName?.trim().toLocaleLowerCase();
    if (key && !organizations.has(key)) organizations.set(key, relationship);
  });
  return [...organizations.values()];
}

export default function CompanyIntelligencePreview() {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || i18n.language || "en";
  const previewRef = useRef(null);
  const hasPlayedRef = useRef(false);
  const company = companyProfileData.profiles.find(
    (profile) => profile.id === companyProfileData.defaultCompanyId,
  );
  const history = useMemo(
    () => (company?.financials?.history || []).filter((entry) => hasFinancialValue(entry.revenue)).slice(-5),
    [company],
  );
  const latestIndex = Math.max(0, history.length - 1);
  const [selectedRevenueIndex, setSelectedRevenueIndex] = useState(latestIndex);
  const [previewRevenueIndex, setPreviewRevenueIndex] = useState(null);
  const [visible, setVisible] = useState(false);
  const [animatedHealth, setAnimatedHealth] = useState(0);
  const [animatedRelationships, setAnimatedRelationships] = useState(0);

  const technologies = company?.technologies || [];
  const technologyPreview = [
    technologies.find((technology) => technology.name.startsWith("SAP ")),
    technologies.find((technology) => technology.name.startsWith("IBM ")),
  ].filter(Boolean);
  const relationships = useMemo(
    () => uniqueRelationships(company?.relationships || []),
    [company],
  );
  const preferredRelationshipNames = [
    "delaware",
    "IBM",
    "Toshiba Global Commerce Solutions",
  ];
  const relationshipPreview = preferredRelationshipNames
    .map((name) => relationships.find((relationship) => relationship.companyName === name))
    .filter(Boolean);
  const healthScore = company?.financials?.health?.score;
  const healthTone = getFinancialHealthTone(healthScore);
  const activeRevenue = history[previewRevenueIndex ?? selectedRevenueIndex] || history[latestIndex];
  const maxRevenue = Math.max(...history.map((entry) => entry.revenue), 1);

  const formatRevenue = (value, currency) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);

  useEffect(() => {
    const element = previewRef.current;
    if (!element) return undefined;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hasPlayedRef.current = true;
      setVisible(true);
      setAnimatedHealth(hasFinancialValue(healthScore) ? Math.round(healthScore) : 0);
      setAnimatedRelationships(relationships.length);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasPlayedRef.current) return;
        hasPlayedRef.current = true;
        setVisible(true);
        observer.disconnect();
      },
      { threshold: 0.3 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [healthScore, relationships.length]);

  useEffect(() => {
    if (!visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    let frameId;
    const startedAt = performance.now();
    const delay = 760;
    const duration = 1050;

    function animate(now) {
      const progress = Math.min(1, Math.max(0, (now - startedAt - delay) / duration));
      const eased = 1 - (1 - progress) ** 3;
      setAnimatedRelationships(Math.round(relationships.length * eased));
      setAnimatedHealth(hasFinancialValue(healthScore) ? Math.round(healthScore * eased) : 0);
      if (progress < 1) frameId = window.requestAnimationFrame(animate);
    }

    frameId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frameId);
  }, [healthScore, relationships.length, visible]);

  if (!company) return null;

  return (
    <div
      ref={previewRef}
      className={styles.preview}
      data-visible={visible ? "true" : "false"}
      aria-label={t("Company intelligence illustration")}
    >
      <div className={styles.grid}>
        <div className={`${styles.cardSlot} ${styles.revenueSlot}`} style={{ "--entrance-delay": `${CARD_DELAYS[0]}ms` }}>
          <section className={`${styles.card} ${styles.revenueCard}`}>
            <p className={styles.cardLabel}>{t("Annual revenue")}</p>
            <div className={styles.revenueSummary}>
              <strong>{activeRevenue ? formatRevenue(activeRevenue.revenue, activeRevenue.currency) : t("N/A")}</strong>
              {activeRevenue && <span>{t("FY {{year}}", { year: activeRevenue.period })}</span>}
            </div>
            <div className={styles.chart} onPointerLeave={() => setPreviewRevenueIndex(null)}>
              {history.map((entry, index) => {
                const selected = index === selectedRevenueIndex;
                const previewed = index === previewRevenueIndex;
                const amount = formatRevenue(entry.revenue, entry.currency);
                return (
                  <button
                    type="button"
                    className={styles.barButton}
                    aria-label={t("Revenue for FY {{year}}: {{amount}}", { year: entry.period, amount })}
                    aria-pressed={selected}
                    key={entry.period}
                    onClick={() => setSelectedRevenueIndex(index)}
                    onFocus={() => setPreviewRevenueIndex(index)}
                    onBlur={() => setPreviewRevenueIndex(null)}
                    onPointerEnter={() => setPreviewRevenueIndex(index)}
                    style={{
                      "--bar-height": `${(entry.revenue / maxRevenue) * 100}%`,
                      "--bar-delay": `${520 + index * 90}ms`,
                    }}
                  >
                    <span className={`${styles.bar} ${selected || previewed ? styles.barActive : ""}`} aria-hidden="true" />
                    <small>{entry.period.slice(2)}</small>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className={`${styles.cardSlot} ${styles.technologiesSlot}`} style={{ "--entrance-delay": `${CARD_DELAYS[1]}ms` }}>
          <section className={`${styles.card} ${styles.technologiesCard}`}>
            <p className={styles.cardLabel}>{t("Technologies")}</p>
            <div className={styles.logoTiles}>
              {technologyPreview.map((technology, index) => (
                <span className={styles.logoTile} style={{ "--tile-delay": `${760 + index * 120}ms` }} key={technology.id}>
                  <TechnologyLogo name={technology.name} />
                </span>
              ))}
              {technologies.length > technologyPreview.length && (
                <span className={`${styles.logoTile} ${styles.remainingTile}`} style={{ "--tile-delay": "1000ms" }}>+{technologies.length - technologyPreview.length}</span>
              )}
            </div>
            <p className={styles.cardMeta}>{t("{{count}} documented technologies", { count: technologies.length })}</p>
          </section>
        </div>

        <div className={`${styles.cardSlot} ${styles.relationshipsSlot}`} style={{ "--entrance-delay": `${CARD_DELAYS[2]}ms` }}>
          <section className={`${styles.card} ${styles.relationshipsCard}`}>
            <p className={styles.cardLabel}>{t("Business relationships")}</p>
            <div className={styles.relationshipContent}>
              <strong>{animatedRelationships}</strong>
              <span className={styles.relationshipDivider} aria-hidden="true" />
              <div className={styles.relationshipLogos}>
                {relationshipPreview.map((relationship, index) => (
                  <span className={styles.logoTile} style={{ "--tile-delay": `${900 + index * 100}ms` }} key={relationship.id}>
                    <RelationshipLogo name={relationship.companyName} />
                  </span>
                ))}
                {relationships.length > relationshipPreview.length && (
                  <span className={`${styles.logoTile} ${styles.remainingTile}`} style={{ "--tile-delay": "1210ms" }}>+{relationships.length - relationshipPreview.length}</span>
                )}
              </div>
            </div>
          </section>
        </div>

        <div className={`${styles.cardSlot} ${styles.healthSlot}`} style={{ "--entrance-delay": `${CARD_DELAYS[3]}ms` }}>
          <section className={`${styles.card} ${styles.healthCard}`} data-health-tone={healthTone}>
            <p className={styles.cardLabel}>{t("Financial health")}</p>
            {hasFinancialValue(healthScore) ? (
              <>
                <div className={styles.healthScore}><strong>{animatedHealth}</strong><span>/100</span></div>
                <span className={styles.healthTrack} aria-hidden="true"><span style={{ width: `${clampScore(animatedHealth)}%` }} /></span>
              </>
            ) : (
              <p className={styles.notRated}>{t("Not rated")}</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
