import { BriefcaseBusiness, Layers3, Search, Settings2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SEARCH_SCENARIOS } from "../../../data/demo/searchScenarios";
import CompanyLogo from "../../demo/search/CompanyLogo";
import styles from "../../../styles/landing/features/OpportunityDiscoveryPreview.module.css";

const RESULT_IDS = ["ecofrost", "moore", "sortbat"];
const SCORE_DELAYS = [650, 900, 1150];
const SIGNALS = {
  ecofrost: { label: "ERP recruitment", icon: BriefcaseBusiness },
  moore: { label: "Digital transformation", icon: Layers3 },
  sortbat: { label: "ERP modernization", icon: Settings2 },
};

export default function OpportunityDiscoveryPreview() {
  const { t } = useTranslation();
  const previewRef = useRef(null);
  const hasPlayedRef = useRef(false);
  const [visible, setVisible] = useState(false);
  const [scores, setScores] = useState([0, 0, 0]);

  const results = useMemo(() => {
    const scenario = SEARCH_SCENARIOS.find((item) => item.id === "erp");
    return RESULT_IDS.map((id) => scenario?.results.find((result) => result.id === id)).filter(Boolean);
  }, []);

  useEffect(() => {
    const element = previewRef.current;
    if (!element) return undefined;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hasPlayedRef.current = true;
      setVisible(true);
      setScores(results.map((result) => result.score));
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
  }, [results]);

  useEffect(() => {
    if (!visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    let frameId;
    const startedAt = performance.now();
    const duration = 850;

    function updateScores(now) {
      const elapsed = now - startedAt;
      let complete = true;
      const nextScores = results.map((result, index) => {
        const progress = Math.min(1, Math.max(0, (elapsed - SCORE_DELAYS[index]) / duration));
        if (progress < 1) complete = false;
        const eased = 1 - (1 - progress) ** 3;
        return Math.round(result.score * eased);
      });

      setScores(nextScores);
      if (!complete) frameId = window.requestAnimationFrame(updateScores);
    }

    frameId = window.requestAnimationFrame(updateScores);
    return () => window.cancelAnimationFrame(frameId);
  }, [results, visible]);

  return (
    <div
      ref={previewRef}
      className={styles.preview}
      data-visible={visible ? "true" : "false"}
      aria-label={t("Opportunity discovery illustration")}
    >
      <div className={styles.composition}>
        <div className={styles.query}>
          <Search size={22} strokeWidth={1.7} aria-hidden="true" />
          <span>{t("Companies modernizing their ERP systems")}</span>
        </div>

        <div className={styles.results}>
          {results.map((result, index) => {
            const signal = SIGNALS[result.id];
            const SignalIcon = signal.icon;
            return (
              <article className={`${styles.resultCard} ${styles[`result${index + 1}`]}`} key={result.id}>
                <CompanyLogo result={result} size="compact" alt="" />
                <div className={styles.resultCopy}>
                  <h4>{result.name}</h4>
                  <p><SignalIcon size={14} strokeWidth={1.7} aria-hidden="true" />{t(signal.label)}</p>
                </div>
                <div className={styles.score} aria-label={t("Relevance score: {{score}} out of 100", { score: result.score })}>
                  <strong>{scores[index]}</strong><span>/100</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
