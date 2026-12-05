import { memo } from "react";

import styles from "../../styles/landing/FAQ.module.css";

const WIDTH = 1400;
const HEIGHT = 450;
const STAR_COUNT = 2800;

function createRandomGenerator(seed) {
  let value = seed;

  return function random() {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function generateStars() {
  const random = createRandomGenerator(42);

  return Array.from({ length: STAR_COUNT }, (_, index) => {
    const x = random() * WIDTH;
    const y = Math.pow(random(), 1.65) * HEIGHT;

    const isSparkle = random() < 0.35;

    const size = isSparkle
      ? 1.2 + Math.pow(random(), 1.8) * 2.2
      : 0.45 + Math.pow(random(), 2) * 1.1;

    const opacity = 0.35 + random() * 0.55;

    return {
      id: index,
      x,
      y,
      size,
      opacity,
      isSparkle,
    };
  });
}

const STARS = generateStars();

function createSparklePath(x, y, size) {
  const outer = size;
  const inner = size * 0.2;

  return `
    M ${x} ${y - outer}
    Q ${x + inner} ${y - inner} ${x + outer} ${y}
    Q ${x + inner} ${y + inner} ${x} ${y + outer}
    Q ${x - inner} ${y + inner} ${x - outer} ${y}
    Q ${x - inner} ${y - inner} ${x} ${y - outer}
    Z
  `;
}

function FAQStars() {
  return (
    <div className={styles.stars} aria-hidden="true">
      <svg
        className={styles.starsSvg}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMin slice"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
      >
        {STARS.map((star) =>
          star.isSparkle ? (
            <path
              key={star.id}
              d={createSparklePath(star.x, star.y, star.size)}
              fill="currentColor"
              opacity={star.opacity}
            />
          ) : (
            <circle
              key={star.id}
              cx={star.x}
              cy={star.y}
              r={star.size}
              fill="currentColor"
              opacity={star.opacity}
            />
          ),
        )}
      </svg>
    </div>
  );
}

export default memo(FAQStars);
