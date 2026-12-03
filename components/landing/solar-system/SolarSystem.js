import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { useTranslation } from "react-i18next";
import * as THREE from "three";

import SolarScene from "./SolarScene";
import PlanetTooltip from "./PlanetTooltip";

import { PLANETS, SOLAR_SCENE } from "../../../data/solarSystem";
import styles from "../../../styles/landing/SolarSystem.module.css";

export default function SolarSystem() {
  const { t } = useTranslation();
  const containerRef = useRef(null);
  const labelRefs = useRef({});

  const [isVisible, setIsVisible] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const [isMobile, setIsMobile] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);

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

  function handleLabelLeave(planetId) {
    setHoveredPlanet((current) => (current === planetId ? null : current));
  }

  return (
    <div className={styles.system}>
      <div
        ref={containerRef}
        className={`${styles.container} ${
          hoveredPlanet ? styles.containerInteractive : ""
        }`}
        onPointerLeave={() => setHoveredPlanet(null)}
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
                  onPlanetHover={setHoveredPlanet}
                  labelRefs={labelRefs}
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
                  onPointerEnter={() => setHoveredPlanet(planet.id)}
                  onPointerLeave={() => handleLabelLeave(planet.id)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {isMobile === false && (
        <p className={styles.hint}>{t("Hover over a planet to explore")}</p>
      )}
    </div>
  );
}
