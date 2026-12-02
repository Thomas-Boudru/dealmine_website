import { useState, useEffect, useRef, useMemo, useCallback } from "react";

import Globe from "react-globe.gl";
import { MeshBasicMaterial } from "three";

import styles from "../../styles/landing/MarketCoverage.module.css";

const INITIAL_VIEW = {
  lat: 46,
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
  const [hoveredCountry, setHoveredCountry] = useState(null);

  const [shouldLoad, setShouldLoad] = useState(false);

  const [isVisible, setIsVisible] = useState(false);

  const [isReady, setIsReady] = useState(false);

  const [hasError, setHasError] = useState(false);

  const [dimensions, setDimensions] = useState({
    width: 0,
    height: 0,
  });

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

    const controls = globe.controls();

    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableRotate = true;

    controls.enableDamping = true;
    controls.dampingFactor = 0.08;

    controls.rotateSpeed = 0.4;
    controls.autoRotate = false;

    const renderer = globe.renderer();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    globe.pointOfView(INITIAL_VIEW, 0);

    setIsReady(true);
  }, []);

  /* ========================================
     PAUSE WHEN OUTSIDE VIEWPORT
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
    };
  }, [isReady, isVisible]);

  /* ========================================
     SUBTLE IDLE MOVEMENT
  ======================================== */

  useEffect(() => {
    if (!isReady || !isVisible) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (mediaQuery.matches || hasInteractedRef.current) {
      return;
    }

    let frameId;
    let startTime = null;
    let lastUpdate = 0;

    function animate(timestamp) {
      if (hasInteractedRef.current || mediaQuery.matches || !globeRef.current) {
        return;
      }

      if (startTime === null) {
        startTime = timestamp;
      }

      const elapsed = (timestamp - startTime) / 1000;

      if (!document.hidden && timestamp - lastUpdate >= 50) {
        const longitudeOffset = Math.sin(elapsed * 0.3) * 7;

        globeRef.current.pointOfView(
          {
            lat: INITIAL_VIEW.lat,
            lng: INITIAL_VIEW.lng + longitudeOffset,
            altitude: INITIAL_VIEW.altitude,
          },
          0,
        );

        lastUpdate = timestamp;
      }

      frameId = requestAnimationFrame(animate);
    }

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [isReady, isVisible]);

  /* ========================================
     USER INTERACTION
  ======================================== */

  const stopIdleMovement = useCallback(() => {
    hasInteractedRef.current = true;
  }, []);

  /* ========================================
     CAMERA NAVIGATION
  ======================================== */

  useEffect(() => {
    if (!isReady || !selectedMarket || !globeRef.current) {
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
  }, [selectedMarket, isReady, stopIdleMovement]);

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

      if (selectedMarket?.id === code) {
        return market.status === "available"
          ? COLORS.selected
          : COLORS.selectedUpcoming;
      }

      if (hoveredCountry === country) {
        return COLORS.hover;
      }

      return market.status === "available" ? COLORS.available : COLORS.upcoming;
    },
    [marketMap, selectedMarket, hoveredCountry],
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

  const getPolygonAltitude = useCallback(() => {
    return 0.006;
  }, []);

  /* ========================================
     COUNTRY INTERACTIONS
  ======================================== */

  const handleCountryHover = useCallback(
    (country) => {
      const code = getCountryCode(country);

      const isMarket = Boolean(marketMap[code]);

      setHoveredCountry(isMarket ? country : null);
    },
    [marketMap],
  );

  const handleCountryClick = useCallback(
    (country) => {
      const market = marketMap[getCountryCode(country)];

      if (market) {
        stopIdleMovement();
        onMarketSelect?.(market);
      }
    },
    [marketMap, onMarketSelect, stopIdleMovement],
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
      onPointerDown={stopIdleMovement}
    >
      {canRender && (
        <Globe
          ref={globeRef}
          width={dimensions.width}
          height={dimensions.height}
          backgroundColor="rgba(0, 0, 0, 0)"
          globeMaterial={globeMaterial}
          showAtmosphere={true}
          atmosphereColor="#dfc29b"
          atmosphereAltitude={0.018}
          showGraticules={true}
          polygonsData={countries}
          polygonCapColor={getPolygonColor}
          polygonStrokeColor={getPolygonBorder}
          polygonSideColor={() => "rgba(185, 165, 140, 0.15)"}
          polygonAltitude={getPolygonAltitude}
          polygonsTransitionDuration={250}
          polygonLabel={() => ""}
          onPolygonHover={handleCountryHover}
          onPolygonClick={handleCountryClick}
          onGlobeReady={handleGlobeReady}
        />
      )}

      {(!isReady || hasError) && <div className={styles.globePlaceholder} />}
    </div>
  );
}
