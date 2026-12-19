import { useTranslation } from "react-i18next";

import CompanyInformation from "./CompanyInformation";
import CompanyMetrics from "./CompanyMetrics";
import LatestSignals from "./LatestSignals";

import styles from "../../../styles/demo/CompanyDemo.module.css";

export default function CompanyOverview({ company, onViewSignals, onOpenSignal }) {
  const { t } = useTranslation();

  return (
    <div className={styles.overview}>
      <CompanyMetrics financials={company.financials} />

      <section className={styles.aboutSection}>
        <h3>{t("About")}</h3>
        <p>{t(company.identity.description)}</p>
      </section>

      <div className={styles.overviewColumns}>
        <CompanyInformation company={company} />
        <LatestSignals
          signals={company.signals}
          onViewAll={onViewSignals}
          onOpenSignal={onOpenSignal}
        />
      </div>
    </div>
  );
}
