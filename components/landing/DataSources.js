import { useTranslation } from "react-i18next";
import dynamic from "next/dynamic";

import styles from "../../styles/landing/DataSources.module.css";

const SolarSystem = dynamic(() => import("./solar-system/SolarSystem"), {
  ssr: false,
});

const DATA_PROVIDERS = [
  {
    id: "ted",
    name: "TED",
  },
  {
    id: "eprocurement",
    name: "e-Procurement",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
  },
  {
    id: "trends",
    name: "Trends-Tendances",
  },
  {
    id: "bce",
    name: "BCE / KBO",
  },
  {
    id: "bnb",
    name: "BNB / NBB",
  },
  {
    id: "datanews",
    name: "Data News",
  },
  {
    id: "madein",
    name: "Made in",
  },
  {
    id: "retaildetail",
    name: "RetailDetail",
  },
  {
    id: "aktus",
    name: "AKTus",
  },
];

/* ========================================
   SECTION HEADING
======================================== */

function DataSourcesHeading() {
  const { t } = useTranslation();

  return (
    <div className={styles.heading}>
      {/*<span className={styles.eyebrow}>{t("Data sources")}</span>*/}

      <h2 className={styles.title}>
        {t("Connected data. Deeper intelligence.")}
      </h2>

      <p className={styles.description}>
        {t(
          "We connect fragmented information across multiple sources to uncover IT opportunities, anticipate needs and build a complete market view.",
        )}
      </p>
    </div>
  );
}

/* ========================================
   DATA PROVIDERS
======================================== */

function DataProviders() {
  const { t } = useTranslation();

  return (
    <div className={styles.providers}>
      <div className={styles.providersHeading}>
        <span className={styles.providersLine} aria-hidden="true" />

        <h3 className={styles.providersTitle}>
          {t("A selection of our data sources")}
        </h3>

        <span className={styles.providersLine} aria-hidden="true" />
      </div>

      <div className={styles.providersViewport}>
        <div className={styles.providersTrack}>
          {[0, 1].map((group) => (
            <div
              key={group}
              className={styles.providersGroup}
              aria-hidden={group === 1 ? true : undefined}
            >
              {DATA_PROVIDERS.map((provider) => (
                <div key={provider.id} className={styles.provider}>
                  <span className={styles.providerName}>{provider.name}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ========================================
   DATA SOURCES SECTION
======================================== */

export default function DataSources() {
  return (
    <section id="data-sources" className={styles.section}>
      {/* Full-width spatial background */}

      <div className={styles.spaceBackground} aria-hidden="true" />

      {/* Aligned section content */}

      <div className={styles.container}>
        <div className={styles.spaceContent}>
          <DataSourcesHeading />

          {/* Interactive 3D solar system */}

          <div className={styles.solarSystem}>
            <SolarSystem />
          </div>

          {/* Data sources */}

          <DataProviders />
        </div>
      </div>
    </section>
  );
}
