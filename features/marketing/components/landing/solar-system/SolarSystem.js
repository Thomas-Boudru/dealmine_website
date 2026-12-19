import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { useTranslation } from "react-i18next";
import { Orbit as OrbitIcon } from "lucide-react";
import * as THREE from "three";

import SolarScene from "./SolarScene";
import PlanetInfoCard from "./PlanetInfoCard";
import PlanetTooltip from "./PlanetTooltip";

import { PLANETS, SOLAR_SCENE } from "../../../data/solarSystem";
import styles from "../../../styles/landing/SolarSystem.module.css";

const CARD_EXIT_DURATION = 160;

export default function SolarSystem() {
  const { t } = useTranslation();
  const containerRef = useRef(null);
  const labelRefs = useRef({});
  const screenPositionsRef = useRef({});
  const closeTimerRef = useRef(null);
  const exitTimerRef = useRef(null);

  const [isVisible, setIsVisible] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const [isCardClosing, setIsCardClosing] = useState(false);
  const [isMobile, setIsMobile] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const clearCloseTimers = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (exitTimerRef.current) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  const cancelClose = useCallback(() => {
    clearCloseTimers();
    setIsCardClosing(false);
  }, [clearCloseTimers]);

  const openPlanet = useCallback(
    (planetId) => {
      cancelClose();
      setHoveredPlanet((current) =>
        current === planetId ? current : planetId,
      );
    },
    [cancelClose],
  );

  const scheduleClose = useCallback(
    (planetId) => {
      if (!planetId) return;

      cancelClose();
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;

        if (reducedMotion) {
          setHoveredPlanet((current) =>
            current === planetId ? null : current,
          );
          return;
        }

        setIsCardClosing(true);
        exitTimerRef.current = window.setTimeout(() => {
          setHoveredPlanet((current) =>
            current === planetId ? null : current,
          );
          setIsCardClosing(false);
          exitTimerRef.current = null;
        }, CARD_EXIT_DURATION);
      }, 225);
    },
    [cancelClose, reducedMotion],
  );

  const closePlanet = useCallback(() => {
    clearCloseTimers();

    if (reducedMotion) {
      setHoveredPlanet(null);
      return;
    }

    setIsCardClosing(true);
    exitTimerRef.current = window.setTimeout(() => {
      setHoveredPlanet(null);
      setIsCardClosing(false);
      exitTimerRef.current = null;
    }, CARD_EXIT_DURATION);
  }, [clearCloseTimers, reducedMotion]);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 768px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updatePreferences = () => {
      setIsMobile(mobileQuery.matches);
      setReducedMotion(motionQuery.matches);
    };

    updatePreferences();
    mobileQuery.addEventListener("change", updatePreferences);
    motionQuery.addEventListener("change", updatePreferences);

    return () => {
      mobileQuery.removeEventListener("change", updatePreferences);
      motionQuery.removeEventListener("change", updatePreferences);
    };
  }, []);

  useEffect(() => {
    return () => clearCloseTimers();
  }, [clearCloseTimers]);

  useEffect(() => {
    if (!hoveredPlanet) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closePlanet();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [closePlanet, hoveredPlanet]);

  useEffect(() => {
    const updatePageVisibility = () => {
      setIsPageVisible(!document.hidden);
    };

    updatePageVisibility();
    document.addEventListener("visibilitychange", updatePageVisibility);

    return () => {
      document.removeEventListener("visibilitychange", updatePageVisibility);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);

        if (entry.isIntersecting) {
          setHasEntered(true);
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const paused =
    !isVisible || !isPageVisible || hoveredPlanet !== null || reducedMotion;
  const shouldRenderScene = isMobile === false && hasEntered;
  const activePlanetIndex = PLANETS.findIndex(
    (planet) => planet.id === hoveredPlanet,
  );
  const activePlanet = PLANETS[activePlanetIndex] || null;

  return (
    <div className={styles.system}>
      <div
        ref={containerRef}
        className={`${styles.container} ${
          hoveredPlanet ? styles.containerInteractive : ""
        }`}
        onPointerLeave={() => scheduleClose(hoveredPlanet)}
      >
        {shouldRenderScene && (
          <>
            <Canvas
              className={styles.canvas}
              orthographic
              camera={{
                position: SOLAR_SCENE.cameraPosition,
                zoom: 1,
                near: 0.1,
                far: 100,
              }}
              dpr={1}
              frameloop={paused ? "demand" : "always"}
              gl={{
                alpha: true,
                antialias: true,
                powerPreference: "low-power",
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.15,
              }}
            >
              <Suspense fallback={null}>
                <SolarScene
                  paused={paused}
                  onPlanetHover={openPlanet}
                  onPlanetLeave={scheduleClose}
                  labelRefs={labelRefs}
                  screenPositionsRef={screenPositionsRef}
                />
              </Suspense>
            </Canvas>

            <div className={styles.labelLayer}>
              {PLANETS.map((planet) => (
                <PlanetTooltip
                  key={planet.id}
                  planet={planet}
                  label={t(planet.title)}
                  labelRef={(element) => {
                    if (element) {
                      labelRefs.current[planet.id] = element;
                    } else {
                      delete labelRefs.current[planet.id];
                    }
                  }}
                  onPointerEnter={() => openPlanet(planet.id)}
                  onPointerLeave={() => scheduleClose(planet.id)}
                  onFocus={() => openPlanet(planet.id)}
                  onBlur={() => scheduleClose(planet.id)}
                  isActive={hoveredPlanet === planet.id}
                  cardId={`planet-info-${planet.id}`}
                />
              ))}
            </div>

            {activePlanet && (
              <PlanetInfoCard
                key={activePlanet.id}
                planet={activePlanet}
                containerRef={containerRef}
                screenPositionsRef={screenPositionsRef}
                onPointerEnter={cancelClose}
                onPointerLeave={() => scheduleClose(activePlanet.id)}
                isClosing={isCardClosing}
              />
            )}
          </>
        )}

        {isMobile === false && (
          <div className={styles.hint}>
            <OrbitIcon size={15} strokeWidth={1.5} aria-hidden="true" />
            <span>{t("Hover to explore")}</span>
          </div>
        )}
      </div>
    </div>
  );
}
