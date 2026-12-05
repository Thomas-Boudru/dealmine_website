import { memo } from "react";

import styles from "../../styles/landing/FAQ.module.css";

const ORBITS = Array.from({ length: 8 }, (_, index) => ({
  id: index,
  rx: 100 + index * 65,
  ry: 60 + index * 43,
}));

const PLANETS = [
  { orbit: 3, angle: -65, radius: 3 },
  { orbit: 5, angle: -110, radius: 4 },
  { orbit: 7, angle: -48, radius: 2.5 },
];

const CENTER_X = 80;
const CENTER_Y = 490;
const ROTATION = -32;

function getPlanetPosition(orbit, angle) {
  const radians = (angle * Math.PI) / 180;

  return {
    x: CENTER_X + orbit.rx * Math.cos(radians),
    y: CENTER_Y + orbit.ry * Math.sin(radians),
  };
}

function FAQOrbits() {
  return (
    <div className={styles.orbits} aria-hidden="true">
      <svg
        className={styles.orbitsSvg}
        viewBox="0 0 620 460"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
      >
        <g transform={`rotate(${ROTATION} ${CENTER_X} ${CENTER_Y})`}>
          {ORBITS.map((orbit) => (
            <ellipse
              key={orbit.id}
              cx={CENTER_X}
              cy={CENTER_Y}
              rx={orbit.rx}
              ry={orbit.ry}
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
          ))}

          {PLANETS.map((planet) => {
            const position = getPlanetPosition(
              ORBITS[planet.orbit],
              planet.angle,
            );

            return (
              <circle
                key={planet.orbit}
                cx={position.x}
                cy={position.y}
                r={planet.radius}
                fill="currentColor"
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}

export default memo(FAQOrbits);
