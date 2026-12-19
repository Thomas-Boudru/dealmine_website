import {
  ChartNoAxesColumnIncreasing,
  FileText,
  Monitor,
  Users,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import companyProfileData from "../../../data/demo/companyProfiles.json";
import useReplayableEntrance from "../../../hooks/useReplayableEntrance";
import { getLocalizedValue } from "../../../utils/companyTechnologies";
import styles from "../../../styles/landing/features/MarketMonitoringPreview.module.css";

const CARD_DELAYS = [180, 400, 620, 840];

export default function MarketMonitoringPreview() {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || i18n.language || "en";
  const { elementRef, isActive } = useReplayableEntrance();
  const company = companyProfileData.profiles.find(
    (profile) => profile.id === companyProfileData.defaultCompanyId,
  );
  const signals = company?.signals || [];
  const erpSignal = signals.find((signal) => signal.id === "delaware-signal");
  const financialSignal = signals.find((signal) => signal.id === "figures-signal");
  const hiringSignal = signals.find((signal) => signal.id === "hiring-bi-engineer");
  const cards = [
    {
      id: "technology",
      category: t("Technology & digital"),
      title: getLocalizedValue(erpSignal, "title", locale) || t("ERP modernization"),
      secondary: company?.identity?.name || "Colruyt Group",
      icon: Monitor,
    },
    {
      id: "procurement",
      category: t("Public procurement"),
      title: t("Contract expiring soon"),
      secondary: t("IT services"),
      icon: FileText,
    },
    {
      id: "financial",
      category: t("Financial"),
      title: getLocalizedValue(financialSignal, "title", locale) || t("Annual investment programme"),
      secondary: company?.identity?.name || "Colruyt Group",
      icon: ChartNoAxesColumnIncreasing,
    },
    {
      id: "people",
      category: t("People & organization"),
      title: getLocalizedValue(hiringSignal, "title", locale) || t("BI Engineer recruitment"),
      secondary: company?.identity?.name || "Colruyt Group",
      icon: Users,
    },
  ];

  return (
    <div
      ref={elementRef}
      className={styles.preview}
      data-visible={isActive ? "true" : "false"}
      aria-label={t("Market monitoring illustration")}
    >
      <div className={styles.composition}>
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              className={`${styles.cardSlot} ${styles[`${card.id}Slot`]}`}
              style={{
                "--entrance-delay": `${CARD_DELAYS[index]}ms`,
                "--dot-delay": `${CARD_DELAYS[index] + 520}ms`,
              }}
              key={card.id}
            >
              <article className={`${styles.notificationCard} ${styles[card.id]}`}>
                <span className={styles.iconBox} aria-hidden="true"><Icon size={22} strokeWidth={1.7} /></span>
                <div className={styles.copy}>
                  <p>{card.category}</p>
                  <h4>{card.title}</h4>
                  <span>{card.secondary}</span>
                </div>
                <span className={styles.notificationDot} aria-hidden="true" />
              </article>
            </div>
          );
        })}
      </div>
    </div>
  );
}
