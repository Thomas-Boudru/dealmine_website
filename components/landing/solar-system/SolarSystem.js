import { Suspense, useEffect, useRef, useState } from "react";

import { Canvas } from "@react-three/fiber";
import * as THREE from "three";

import SolarScene from "./SolarScene";

import styles from "../../../styles/landing/SolarSystem.module.css";

export default function SolarSystem() {
  const containerRef = useRef(null);

  const [isVisible, setIsVisible] = useState(false);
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
    const container = containerRef.current;

    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);

        if (entry.isIntersecting) {
          setHasEntered(true);
        }
      },
      {
        threshold: 0.05,
      },
    );

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const paused = !isVisible || hoveredPlanet !== null || reducedMotion;

  return (
    <div
      ref={containerRef}
      className={styles.container}
      onPointerLeave={() => setHoveredPlanet(null)}
      style={{
        cursor: hoveredPlanet ? "pointer" : "default",
      }}
    >
      {isMobile === false && hasEntered && (
        <Canvas
          className={styles.canvas}
          camera={{
            position: [0, 7.5, 12],
            fov: 42,
            near: 0.1,
            far: 100,
          }}
          dpr={[1, 1.5]}
          frameloop={paused ? "demand" : "always"}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "low-power",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
          }}
        >
          <Suspense fallback={null}>
            <SolarScene paused={paused} onPlanetHover={setHoveredPlanet} />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
