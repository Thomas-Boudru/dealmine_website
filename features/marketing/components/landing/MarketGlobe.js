import { useState, useEffect, useRef, useMemo, useCallback } from "react";

import Globe from "react-globe.gl";
import { MeshBasicMaterial } from "three";

import styles from "../../styles/landing/MarketCoverage.module.css";

const MOBILE_BREAKPOINT = 768;

const INITIAL_VIEW = {
  lat: 46,
  lng: 5,
  altitude: 1.8,
};

const MOBILE_VIEW = {
  lat: 49,
  lng: 5,
  altitude: 1.8,
};

const COLORS = {
  globe: "#f5f1ea",

  country: "#eeeae3",
  border: "#b9afa1",

  available: "#dfc29b",
  availableBorder: "#ad8b60",

  upcoming: "#e9dfd0",
  upcomingBorder: "#c5b399",

  selected: "#c6a174",
  selectedUpcoming: "#d8c5a9",

  hover: "#d4b68e",
};

const GLOBE_RENDERER_CONFIG = {
  alpha: true,
  antialias: true,
  powerPreference: "low-power",
};

const getPolygonAltitude = () => 0.006;
const getPolygonLabel = () => "";
const getPolygonSideColor = () => "rgba(185, 165, 140, 0.15)";

function getCountryCode(country) {
  return country?.properties?.ADM0_A3 || null;
}

export default function MarketGlobe({
  markets,
  selectedMarket,
  onMarketSelect,
}) {
  const globeRef = useRef(null);
  const containerRef = useRef(null);

  const hasInteractedRef = useRef(false);

  const [countries, setCountries] = useState([]);
  const [hoveredCountryCode, setHoveredCountryCode] = useState(null);

  const [shouldLoad, setShouldLoad] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [dimensions, setDimensions] = useState({
    width: 0,
    height: 0,
  });

  /* ========================================
     RESPONSIVE MODE
  ======================================== */

  useEffect(() => {
    const mobileQuery = window.matchMedia(
      `(max-width: ${MOBILE_BREAKPOINT}px)`,
    );
    const motionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    function updatePreferences() {
      setIsMobile(mobileQuery.matches);
      setReducedMotion(motionQuery.matches);
    }

    updatePreferences();

    mobileQuery.addEventListener("change", updatePreferences);
    motionQuery.addEventListener("change", updatePreferences);

    return () => {
      mobileQuery.removeEventListener("change", updatePreferences);
      motionQuery.removeEventListener("change", updatePreferences);
    };
  }, []);

  /* ========================================
     MARKET LOOKUP
  ======================================== */

  const marketMap = useMemo(() => {
    return Object.fromEntries(markets.map((market) => [market.id, market]));
  }, [markets]);

  /* ========================================
     GLOBE MATERIAL
  ======================================== */

  const globeMaterial = useMemo(() => {
    return new MeshBasicMaterial({
      color: COLORS.globe,
    });
  }, []);

  useEffect(() => {
    return () => globeMaterial.dispose();
  }, [globeMaterial]);

  /* ========================================
     LAZY LOADING
  ======================================== */

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "300px",
      },
    );

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  /* ========================================
     VISIBILITY
  ======================================== */

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.01,
      },
    );

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  /* ========================================
     LOAD GEOGRAPHICAL DATA
  ======================================== */

  useEffect(() => {
    if (!shouldLoad) return;

    const controller = new AbortController();

    async function loadCountries() {
      try {
        const response = await fetch("/data/market-globe.geojson", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load geographical data");
        }

        const data = await response.json();

        if (!Array.isArray(data.features)) {
          throw new Error("Invalid geographical data");
        }

        setCountries(data.features);
      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Unable to load globe:", error);

        setHasError(true);
      }
    }

    loadCountries();

    return () => controller.abort();
  }, [shouldLoad]);

  /* ========================================
     RESPONSIVE DIMENSIONS
  ======================================== */

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    function updateDimensions() {
      const width = Math.round(container.clientWidth);
      const height = Math.round(container.clientHeight);

      setDimensions((previous) => {
        if (previous.width === width && previous.height === height) {
          return previous;
        }

        return { width, height };
      });
    }

    updateDimensions();

    const observer = new ResizeObserver(updateDimensions);

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  /* ========================================
     INITIAL CAMERA
  ======================================== */

  const handleGlobeReady = useCallback(() => {
    const globe = globeRef.current;

    if (!globe) return;

    const mobile = window.matchMedia(
      `(max-width: ${MOBILE_BREAKPOINT}px)`,
    ).matches;

    const controls = globe.controls();

    controls.enabled = !mobile;

    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableRotate = !mobile;

    controls.enableDamping = !mobile;
    controls.dampingFactor = 0.08;

    controls.rotateSpeed = 0.4;
    controls.autoRotate = false;

    const renderer = globe.renderer();

    renderer.setPixelRatio(1);

    globe.pointOfView(mobile ? MOBILE_VIEW : INITIAL_VIEW, 0);

    setIsReady(true);
  }, []);

  /* ========================================
     RESPONSIVE INTERACTION MODE
  ======================================== */

  useEffect(() => {
    if (!isReady || !globeRef.current) return;

    const globe = globeRef.current;
    const controls = globe.controls();

    controls.enabled = !isMobile;

    controls.enableRotate = !isMobile;
    controls.enableDamping = !isMobile;

    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate =
      !isMobile && !reducedMotion && !hasInteractedRef.current;
    controls.autoRotateSpeed = 0.08;

    if (isMobile) {
      globe.pointOfView(MOBILE_VIEW, 0);
    }
  }, [isMobile, isReady, reducedMotion]);

  /* ========================================
     RENDERING MANAGEMENT
  ======================================== */

  useEffect(() => {
    if (!isReady || !globeRef.current) return;

    const globe = globeRef.current;

    function updateRendering() {
      if (isVisible && !document.hidden) {
        globe.resumeAnimation();
      } else {
        globe.pauseAnimation();
      }
    }

    updateRendering();

    document.addEventListener("visibilitychange", updateRendering);

    return () => {
      document.removeEventListener("visibilitychange", updateRendering);
      globe.pauseAnimation();
    };
  }, [isReady, isVisible]);

  /* ========================================
     SUBTLE IDLE MOVEMENT
     DESKTOP ONLY — USE THE GLOBE RENDER LOOP
  ======================================== */

  useEffect(() => {
    if (!isReady || !globeRef.current) return;

    const controls = globeRef.current.controls();

    controls.autoRotate =
      isVisible &&
      !isMobile &&
      !reducedMotion &&
      !hasInteractedRef.current;
    controls.autoRotateSpeed = 0.08;
  }, [isReady, isVisible, isMobile, reducedMotion]);

  /* ========================================
     USER INTERACTION
  ======================================== */

  const stopIdleMovement = useCallback(() => {
    hasInteractedRef.current = true;

    if (globeRef.current) {
      globeRef.current.controls().autoRotate = false;
    }
  }, []);

  /* ========================================
     CAMERA NAVIGATION
     DESKTOP ONLY
  ======================================== */

  useEffect(() => {
    if (!isReady || isMobile || !selectedMarket || !globeRef.current) {
      return;
    }

    stopIdleMovement();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    globeRef.current.pointOfView(
      {
        lat: selectedMarket.lat,
        lng: selectedMarket.lng,
        altitude: 1.55,
      },
      reducedMotion ? 0 : 1100,
    );
  }, [selectedMarket, isReady, isMobile, stopIdleMovement]);

  /* ========================================
     COUNTRY COLORS
  ======================================== */

  const getPolygonColor = useCallback(
    (country) => {
      const code = getCountryCode(country);
      const market = marketMap[code];

      if (!market) {
        return COLORS.country;
      }

      if (!isMobile && selectedMarket?.id === code) {
        return market.status === "available"
          ? COLORS.selected
          : COLORS.selectedUpcoming;
      }

      if (!isMobile && hoveredCountryCode === code) {
        return COLORS.hover;
      }

      return market.status === "available" ? COLORS.available : COLORS.upcoming;
    },
    [marketMap, selectedMarket, hoveredCountryCode, isMobile],
  );

  const getPolygonBorder = useCallback(
    (country) => {
      const market = marketMap[getCountryCode(country)];

      if (!market) {
        return COLORS.border;
      }

      return market.status === "available"
        ? COLORS.availableBorder
        : COLORS.upcomingBorder;
    },
    [marketMap],
  );

  /* ========================================
     COUNTRY INTERACTIONS
     DESKTOP ONLY
  ======================================== */

  const handleCountryHover = useCallback(
    (country) => {
      if (isMobile) return;

      const code = getCountryCode(country);

      const nextCode = marketMap[code] ? code : null;

      setHoveredCountryCode((currentCode) =>
        currentCode === nextCode ? currentCode : nextCode,
      );
    },
    [marketMap, isMobile],
  );

  const handleCountryClick = useCallback(
    (country) => {
      if (isMobile) return;

      const market = marketMap[getCountryCode(country)];

      if (market) {
        stopIdleMovement();
        onMarketSelect?.(market);
      }
    },
    [marketMap, onMarketSelect, stopIdleMovement, isMobile],
  );

  /* ========================================
     RENDER
  ======================================== */

  const canRender =
    shouldLoad &&
    !hasError &&
    countries.length > 0 &&
    dimensions.width > 0 &&
    dimensions.height > 0;

  return (
    <div
      ref={containerRef}
      className={styles.globeCanvas}
      onPointerDown={isMobile ? undefined : stopIdleMovement}
    >
      {canRender && (
        <Globe
          ref={globeRef}
          width={dimensions.width}
          height={dimensions.height}
          backgroundColor="rgba(0, 0, 0, 0)"
          rendererConfig={GLOBE_RENDERER_CONFIG}
          globeMaterial={globeMaterial}
          globeCurvatureResolution={6}
          showAtmosphere={true}
          atmosphereColor="#dfc29b"
          atmosphereAltitude={0.018}
          showGraticules={true}
          polygonsData={countries}
          polygonCapColor={getPolygonColor}
          polygonStrokeColor={getPolygonBorder}
          polygonSideColor={getPolygonSideColor}
          polygonAltitude={getPolygonAltitude}
          polygonCapCurvatureResolution={7}
          polygonsTransitionDuration={isMobile ? 0 : 250}
          polygonLabel={getPolygonLabel}
          enablePointerInteraction={!isMobile}
          onPolygonHover={isMobile ? undefined : handleCountryHover}
          onPolygonClick={isMobile ? undefined : handleCountryClick}
          onGlobeReady={handleGlobeReady}
        />
      )}

      {(!isReady || hasError) && <div className={styles.globePlaceholder} />}
    </div>
  );
}
