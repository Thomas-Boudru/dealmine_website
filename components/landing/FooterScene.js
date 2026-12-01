import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import styles from "../../styles/landing/FooterScene.module.css";

const STARS = [
  { x: 8, y: 18, size: 2, delay: 0, duration: 5 },
  { x: 21, y: 76, size: 1, delay: 2, duration: 6 },
  { x: 35, y: 12, size: 2, delay: 1, duration: 4 },
  { x: 48, y: 85, size: 1, delay: 3, duration: 7 },
  { x: 58, y: 24, size: 2, delay: 2, duration: 5 },
  { x: 72, y: 8, size: 1, delay: 4, duration: 6 },
  { x: 89, y: 30, size: 2, delay: 1, duration: 8 },
  { x: 94, y: 72, size: 1, delay: 3, duration: 4 },
];

export default function FooterScene() {
  const sceneRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = sceneRef.current;

    if (!element) return;

    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.05,
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={sceneRef}
      className={`${styles.scene} ${isVisible ? styles.sceneActive : ""}`}
      aria-hidden="true"
    >
      <div className={styles.stars}>
        {STARS.map((star, index) => (
          <span
            key={index}
            className={styles.star}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              "--star-delay": `${star.delay}s`,
              "--star-duration": `${star.duration}s`,
            }}
          />
        ))}
      </div>

      <div className={styles.shootingStar} />

      <div
        className={`${styles.shootingStar} ${styles.shootingStarSecondary}`}
      />

      <div className={`${styles.shootingStar} ${styles.shootingStarThird}`} />

      <div className={`${styles.shootingStar} ${styles.shootingStarFourth}`} />

      <div className={`${styles.shootingStar} ${styles.shootingStarFifth}`} />

      <div className={styles.probeGroup}>
        <div className={styles.beamOrigin}>
          <div className={styles.beamWrapper}>
            <div className={styles.beam} />
          </div>

          <div className={styles.projectorGlow} />
        </div>

        <Image
          src="/footer/exploration-probe.webp"
          alt=""
          width={900}
          height={600}
          className={styles.probeImage}
          sizes="(max-width: 768px) 180px, 260px"
        />
      </div>

      <div className={styles.asteroidGroup}>
        <Image
          src="/footer/asteroid.webp"
          alt=""
          width={900}
          height={600}
          className={styles.asteroidImage}
          sizes="(max-width: 768px) 260px, 420px"
        />

        <div className={styles.asteroidLight} />
      </div>
    </div>
  );
}
