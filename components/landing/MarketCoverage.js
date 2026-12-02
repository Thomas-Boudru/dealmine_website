import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useTranslation } from "react-i18next";

import styles from "../../styles/landing/MarketCoverage.module.css";

const MarketGlobe = dynamic(() => import("./MarketGlobe"), {
  ssr: false,
  loading: () => <div className={styles.globePlaceholder} />,
});

const MARKETS = [
  {
    id: "BEL",
    name: "Belgium",
    flag: "/flags/belgium.svg",
    status: "available",
    lat: 50.5039,
    lng: 4.4699,
  },
  {
    id: "LUX",
    name: "Luxembourg",
    flag: "/flags/luxembourg.svg",
    status: "available",
    lat: 49.8153,
    lng: 6.1296,
  },
  {
    id: "FRA",
    name: "France",
    flag: "/flags/france.svg",
    status: "upcoming",
    lat: 46.6034,
    lng: 1.8883,
  },
  {
    id: "NLD",
    name: "Netherlands",
    flag: "/flags/netherlands.svg",
    status: "upcoming",
    lat: 52.1326,
    lng: 5.2913,
  },
];

export default function MarketCoverage() {
  const { t } = useTranslation();

  const [selectedMarket, setSelectedMarket] = useState(null);

  const handleMarketSelect = useCallback((market) => {
    setSelectedMarket({
      ...market,
      selectionId: Date.now(),
    });
  }, []);

  return (
    <section id="market-coverage" className={styles.section}>
      <div className={styles.container}>
        {/* CONTENT */}

        <div className={styles.content}>
          {/*<span className={styles.eyebrow}>{t("Market coverage")}</span>*/}

          <h2 className={styles.title}>
            {t("Local intelligence.")}
            <br />
            {t("Global ambition.")}
          </h2>

          <p className={styles.description}>
            {t(
              "Starting with Belgium and Luxembourg. Built to explore new markets.",
            )}
          </p>

          <div className={styles.markets}>
            {MARKETS.map((market) => {
              const isAvailable = market.status === "available";

              return (
                <div key={market.id} className={styles.market}>
                  <div className={styles.marketIdentity}>
                    <Image
                      src={market.flag}
                      alt=""
                      width={28}
                      height={20}
                      className={styles.flag}
                    />

                    <span className={styles.marketName}>{t(market.name)}</span>
                  </div>

                  <div
                    className={`${styles.status} ${
                      isAvailable
                        ? styles.statusAvailable
                        : styles.statusUpcoming
                    }`}
                  >
                    <span
                      className={
                        isAvailable ? styles.statusDot : styles.statusLoader
                      }
                      aria-hidden="true"
                    />

                    <span>
                      {isAvailable ? t("Available") : t("Coming soon")}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* INTERACTIVE GLOBE */}

        <div className={styles.visual}>
          <MarketGlobe
            markets={MARKETS}
            selectedMarket={selectedMarket}
            onMarketSelect={handleMarketSelect}
          />

          <div className={styles.globeHint}>{t("Drag to explore")}</div>
        </div>
      </div>
    </section>
  );
}
