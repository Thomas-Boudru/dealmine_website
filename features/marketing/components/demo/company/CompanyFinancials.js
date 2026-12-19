import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";

import FinancialEvolution from "./FinancialEvolution";
import FinancialHealth from "./FinancialHealth";
import FinancialRatios from "./FinancialRatios";

import styles from "../../../styles/demo/CompanyFinancials.module.css";

export default function CompanyFinancials({ company }) {
  const { t } = useTranslation();
  const { financials } = company;
  const financialSourceId =
    financials.revenue?.sourceIds?.[0] ||
    financials.history?.[0]?.sourceIds?.[0];
  const financialSource = company.sources.find(
    (source) => source.id === financialSourceId,
  );

  return (
    <div className={styles.financials}>
      <div className={styles.primaryRow}>
        <FinancialEvolution financials={financials} />
        <FinancialHealth health={financials.health} />
      </div>

      <FinancialRatios ratios={financials.ratios} />

      <footer className={styles.sourceFooter}>
        <div>
          <span>
            {t("Source: {{source}}", {
              source: t("Colruyt Group annual report"),
            })}
          </span>
          <span aria-hidden="true">·</span>
          <span>{t("FY {{year}}", { year: financials.revenue?.period })}</span>
          {financialSource?.url && (
            <a href={financialSource.url} target="_blank" rel="noreferrer">
              {t("View source")}
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          )}
        </div>
        <em>{t("Consolidated group financial data")}</em>
      </footer>
    </div>
  );
}
