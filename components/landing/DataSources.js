import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import dynamic from "next/dynamic";

import { DATA_PROVIDERS } from "../../data/dataProviders";
import MobileSolarSystem from "./solar-system/MobileSolarSystem";
import styles from "../../styles/landing/DataSources.module.css";

const SolarSystem = dynamic(() => import("./solar-system/SolarSystem"), {
  ssr: false,
});

const SCROLL_SPEED_PX_PER_SECOND = 10;
const DESKTOP_MEDIA_QUERY = "(min-width: 769px)";

function DesktopSolarSystem() {
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const updateMode = () => setShouldRender(mediaQuery.matches);

    updateMode();
    mediaQuery.addEventListener("change", updateMode);

    return () => mediaQuery.removeEventListener("change", updateMode);
  }, []);

  return shouldRender ? <SolarSystem /> : null;
}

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
  const trackRef = useRef(null);
  const groupRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    const group = groupRef.current;

    if (!track || !group) return;

    function updateDuration() {
      const distance = group.getBoundingClientRect().width;

      if (distance > 0) {
        track.style.setProperty(
          "--providers-scroll-duration",
          `${distance / SCROLL_SPEED_PX_PER_SECOND}s`,
        );
      }
    }

    updateDuration();

    const observer = new ResizeObserver(updateDuration);
    observer.observe(group);

    return () => observer.disconnect();
  }, [t]);

  return (
    <div className={styles.providers}>
      <div className={styles.providersHeading}>
        <span className={styles.providersLine} aria-hidden="true" />

        <h3 className={styles.providersTitle}>
          {t("A selection of our data sources")}
        </h3>

        <span className={styles.providersLine} aria-hidden="true" />
      </div>

      <div
        className={styles.providersViewport}
        aria-label={t("A selection of our data sources")}
      >
        <div ref={trackRef} className={styles.providersTrack}>
          {[0, 1].map((group) => (
            <ul
              key={group}
              ref={group === 0 ? groupRef : undefined}
              className={styles.providersGroup}
              aria-hidden={group === 1 ? true : undefined}
            >
              {DATA_PROVIDERS.map((provider) => (
                <li key={provider.id} className={styles.provider}>
                  <span
                    className={`${styles.providerName} ${
                      styles[provider.variant]
                    }`}
                  >
                    {provider.translate ? t(provider.name) : provider.name}
                  </span>
                </li>
              ))}
            </ul>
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
            <DesktopSolarSystem />
            <MobileSolarSystem />
          </div>

          {/* Data sources */}

          <DataProviders />
        </div>
      </div>
    </section>
  );
}
