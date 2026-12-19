import { useEffect, useRef, useState } from "react";

export default function useReplayableEntrance({
  threshold = 0.3,
  resetDelay = 1500,
} = {}) {
  const elementRef = useRef(null);
  const activeRef = useRef(false);
  const [isActive, setIsActive] = useState(false);
  const [runId, setRunId] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      activeRef.current = true;
      setReducedMotion(true);
      setIsActive(true);
      setRunId((current) => current + 1);
      return undefined;
    }

    let resetTimer = null;
    let frameId = null;
    let intersectsViewport = false;
    const featureCard = element.closest("[data-feature-card]");

    function cancelReset() {
      if (resetTimer === null) return;
      window.clearTimeout(resetTimer);
      resetTimer = null;
    }

    function scheduleReset() {
      if (!activeRef.current || resetTimer !== null) return;
      resetTimer = window.setTimeout(() => {
        resetTimer = null;
        activeRef.current = false;
        setIsActive(false);
      }, resetDelay);
    }

    function isFeatureOnTop(rect) {
      if (!featureCard || typeof document.elementsFromPoint !== "function") return true;
      const x = Math.min(window.innerWidth - 1, Math.max(0, rect.left + rect.width / 2));
      const visibleTop = Math.max(0, rect.top);
      const visibleBottom = Math.min(window.innerHeight, rect.bottom);
      const height = Math.max(0, visibleBottom - visibleTop);
      if (height === 0) return false;
      const points = [0.25, 0.5, 0.75].map((position) => visibleTop + height * position);
      const visiblePoints = points.filter((y) => {
        const topElement = document.elementsFromPoint(x, y)[0];
        return topElement && featureCard.contains(topElement);
      });
      return visiblePoints.length >= 2;
    }

    function checkActivation() {
      frameId = null;
      const rect = element.getBoundingClientRect();
      const visibleWidth = Math.max(0, Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0));
      const visibleHeight = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
      const visibleRatio = rect.width && rect.height
        ? (visibleWidth * visibleHeight) / (rect.width * rect.height)
        : 0;
      const onTop = intersectsViewport && isFeatureOnTop(rect);

      if (onTop) {
        cancelReset();
        if (visibleRatio >= threshold && !activeRef.current) {
          activeRef.current = true;
          setIsActive(true);
          setRunId((current) => current + 1);
        }
      } else {
        scheduleReset();
      }
    }

    function requestCheck() {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(checkActivation);
    }

    const observer = new IntersectionObserver(([entry]) => {
      intersectsViewport = entry.isIntersecting;
      requestCheck();
    }, { threshold: [0, threshold] });

    observer.observe(element);
    window.addEventListener("scroll", requestCheck, { passive: true });
    window.addEventListener("resize", requestCheck);
    requestCheck();
    return () => {
      cancelReset();
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener("scroll", requestCheck);
      window.removeEventListener("resize", requestCheck);
    };
  }, [resetDelay, threshold]);

  return { elementRef, isActive, runId, reducedMotion };
}
