import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { MoveHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";

import { PLANETS } from "../../../data/solarSystem";
import styles from "../../../styles/landing/solar-system/MobileSolarSystem.module.css";

const MOBILE_BREAKPOINT = 768;
const MobileAnimatedPlanet = dynamic(() => import("./MobileAnimatedPlanet"), {
  ssr: false,
});

function MobilePlanet({ planet, canRenderWebGL, shouldAnimate }) {
  const [isRendererReady, setIsRendererReady] = useState(false);
  const handleReady = useCallback(() => setIsRendererReady(true), []);

  useEffect(() => {
    setIsRendererReady(false);
  }, [planet.id]);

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
      <div
        className={`${styles.staticPlanet} ${
          isRendererReady ? styles.staticPlanetHidden : ""
        }`}
      >
        {planet.rings && (
          <>
            <span className={`${styles.rings} ${styles.ringsBack}`} />
            <span className={`${styles.rings} ${styles.ringsFront}`} />
          </>
        )}

        <span className={styles.planetBody} />
      </div>

      {canRenderWebGL && (
        <MobileAnimatedPlanet
          key={planet.id}
          planet={planet}
          active={shouldAnimate}
          className={`${styles.planetCanvas} ${
            isRendererReady ? styles.planetCanvasReady : ""
          }`}
          onReady={handleReady}
        />
      )}
    </div>
  );
}

function MobilePlanetCard({
  planet,
  index,
  cardRef,
  isActive,
  canRenderWebGL,
  shouldAnimate,
}) {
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
        <MobilePlanet
          planet={planet}
          canRenderWebGL={isActive && canRenderWebGL}
          shouldAnimate={isActive && shouldAnimate}
        />
      </div>
    </article>
  );
}

export default function MobileSolarSystem() {
  const { t } = useTranslation();
  const carouselRef = useRef(null);
  const cardRefs = useRef([]);
  const activeIndexRef = useRef(0);
  const scrollEndTimerRef = useRef(null);
  const systemRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canUseWebGL, setCanUseWebGL] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [isSwiping, setIsSwiping] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      `(max-width: ${MOBILE_BREAKPOINT}px)`,
    );
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMode = () => {
      setIsMobile(mediaQuery.matches);
      setReducedMotion(motionQuery.matches);
    };

    updateMode();
    mediaQuery.addEventListener("change", updateMode);
    motionQuery.addEventListener("change", updateMode);

    return () => {
      mediaQuery.removeEventListener("change", updateMode);
      motionQuery.removeEventListener("change", updateMode);
    };
  }, []);

  useEffect(() => {
    if (!isMobile || reducedMotion) {
      setCanUseWebGL(false);
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      const context =
        canvas.getContext("webgl2") || canvas.getContext("webgl");

      setCanUseWebGL(Boolean(context));
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setCanUseWebGL(false);
    }
  }, [isMobile, reducedMotion]);

  useEffect(() => {
    const system = systemRef.current;

    if (!isMobile || !system) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsSectionVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );

    observer.observe(system);

    return () => observer.disconnect();
  }, [isMobile]);

  useEffect(() => {
    const updatePageVisibility = () => setIsPageVisible(!document.hidden);

    updatePageVisibility();
    document.addEventListener("visibilitychange", updatePageVisibility);

    return () =>
      document.removeEventListener("visibilitychange", updatePageVisibility);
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

    function handleScroll() {
      setIsSwiping(true);

      if (scrollEndTimerRef.current) {
        window.clearTimeout(scrollEndTimerRef.current);
      }

      scrollEndTimerRef.current = window.setTimeout(() => {
        setIsSwiping(false);
        scrollEndTimerRef.current = null;
      }, 120);
    }

    carousel.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      carousel.removeEventListener("scroll", handleScroll);

      if (scrollEndTimerRef.current) {
        window.clearTimeout(scrollEndTimerRef.current);
        scrollEndTimerRef.current = null;
      }
    };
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
      ref={systemRef}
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
            isActive={index === activeIndex}
            canRenderWebGL={canUseWebGL}
            shouldAnimate={
              canUseWebGL &&
              isSectionVisible &&
              isPageVisible &&
              !isSwiping
            }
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
