import { useEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";

import { PLANETS } from "../../../data/solarSystem";
import styles from "../../../styles/landing/solar-system/MobileSolarSystem.module.css";

const MOBILE_BREAKPOINT = 768;

function MobilePlanet({ planet }) {
  return (
    <div
      className={styles.planetComposition}
      data-planet={planet.name.toLowerCase()}
      style={{
        "--planet-texture": `url("${planet.texture}")`,
        "--ring-texture": planet.rings
          ? `url("${planet.rings.texture}")`
          : undefined,
      }}
      aria-hidden="true"
    >
      {planet.rings && (
        <>
          <span className={`${styles.rings} ${styles.ringsBack}`} />
          <span className={`${styles.rings} ${styles.ringsFront}`} />
        </>
      )}

      <span className={styles.planetBody} />
    </div>
  );
}

function MobilePlanetCard({ planet, index, cardRef }) {
  const { t } = useTranslation();
  const titleId = `mobile-planet-title-${planet.id}`;

  return (
    <article
      ref={cardRef}
      className={styles.card}
      aria-labelledby={titleId}
      data-card-index={index}
    >
      <h3 id={titleId} className={styles.title}>
        {t(planet.title)}
      </h3>

      <p className={styles.description}>{t(planet.description)}</p>

      <div className={styles.separator} aria-hidden="true" />

      <ul className={styles.dataTypes}>
        {planet.dataTypes.map((dataType) => (
          <li key={dataType} className={styles.dataType}>
            <span className={styles.plus} aria-hidden="true">
              +
            </span>
            <span>{t(dataType)}</span>
          </li>
        ))}
      </ul>

      <div className={styles.separator} aria-hidden="true" />

      <h4 className={styles.sourcesTitle}>{t("Data sources")}</h4>

      <p className={styles.sources}>
        {planet.sources.map((source) => (
          <span
            key={source.name}
            className={styles.source}
            data-source-status={source.status}
          >
            {t(source.name)}
          </span>
        ))}
      </p>

      <div className={styles.planetStage}>
        <MobilePlanet planet={planet} />
      </div>
    </article>
  );
}

export default function MobileSolarSystem() {
  const { t } = useTranslation();
  const carouselRef = useRef(null);
  const cardRefs = useRef([]);
  const activeIndexRef = useRef(0);
  const [isMobile, setIsMobile] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      `(max-width: ${MOBILE_BREAKPOINT}px)`,
    );
    const updateMode = () => setIsMobile(mediaQuery.matches);

    updateMode();
    mediaQuery.addEventListener("change", updateMode);

    return () => mediaQuery.removeEventListener("change", updateMode);
  }, []);

  useEffect(() => {
    const carousel = carouselRef.current;

    if (!isMobile || !carousel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let nextIndex = activeIndexRef.current;
        let highestRatio = 0;

        for (const entry of entries) {
          if (entry.intersectionRatio > highestRatio) {
            highestRatio = entry.intersectionRatio;
            nextIndex = Number(entry.target.dataset.cardIndex);
          }
        }

        if (highestRatio >= 0.55 && nextIndex !== activeIndexRef.current) {
          activeIndexRef.current = nextIndex;
          setActiveIndex(nextIndex);
        }
      },
      {
        root: carousel,
        threshold: [0.55, 0.7, 0.85],
      },
    );

    for (const card of cardRefs.current) {
      if (card) observer.observe(card);
    }

    return () => observer.disconnect();
  }, [isMobile]);

  function goToCard(index) {
    const card = cardRefs.current[index];

    if (!card) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    card.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  function handleKeyDown(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();

    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = Math.max(
      0,
      Math.min(PLANETS.length - 1, activeIndexRef.current + direction),
    );

    goToCard(nextIndex);
  }

  return (
    <div
      className={styles.system}
      role="region"
      aria-roledescription="carousel"
      aria-label={t("Data intelligence categories")}
      onKeyDown={handleKeyDown}
    >
      <div ref={carouselRef} className={styles.carousel} tabIndex={0}>
        {PLANETS.map((planet, index) => (
          <MobilePlanetCard
            key={planet.id}
            planet={planet}
            index={index}
            cardRef={(element) => {
              cardRefs.current[index] = element;
            }}
          />
        ))}
      </div>

      <div className={styles.controls}>
        <div className={styles.pagination}>
          {PLANETS.map((planet, index) => (
            <button
              key={planet.id}
              type="button"
              className={`${styles.dot} ${
                index === activeIndex ? styles.dotActive : ""
              }`}
              onClick={() => goToCard(index)}
              aria-label={t("Explore {{category}}", {
                category: t(planet.title),
              })}
              aria-current={index === activeIndex ? "true" : undefined}
            />
          ))}
        </div>

        <div className={styles.hint}>
          <MoveHorizontal size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>{t("Swipe to explore")}</span>
        </div>
      </div>
    </div>
  );
}
