import { useTranslation } from "react-i18next";

import styles from "../../styles/landing/DataSources.module.css";

export default function DataSources() {
  const { t } = useTranslation();

  return (
    <section id="data-sources" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>{t("Data sources")}</span>

          <h2 className={styles.title}>
            {t("Connected data. Deeper intelligence.")}
          </h2>

          <p className={styles.description}>
            {t(
              "We connect fragmented information across multiple sources to uncover opportunities you wouldn't find otherwise.",
            )}
          </p>
        </div>

        {/* Future data sources visualization */}
      </div>
    </section>
  );
}
