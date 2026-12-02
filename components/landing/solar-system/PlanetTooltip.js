import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

import styles from "../../../styles/landing/SolarSystem.module.css";

const LABEL_HEIGHT = 34;
const COLLISION_GAP = 7;
const VIEWPORT_PADDING = 8;

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

export function PlanetLabelLayout({ planets, labelRefs, screenPositions }) {
  const renderedPositions = useRef({});

  useFrame(({ size }, delta) => {
    const labels = planets
      .map((planet) => {
        const element = labelRefs.current[planet.id];
        const position = screenPositions.current[planet.id];

        if (!element || !position) return null;

        const width = Math.min(planet.labelWidth, size.width - 16);
        const halfWidth = width / 2;

        return {
          element,
          planet,
          width,
          x: clamp(
            position.x + planet.labelOffset[0],
            halfWidth + VIEWPORT_PADDING,
            size.width - halfWidth - VIEWPORT_PADDING,
          ),
          y: clamp(
            position.y + planet.labelOffset[1],
            LABEL_HEIGHT / 2 + VIEWPORT_PADDING,
            size.height - LABEL_HEIGHT / 2 - VIEWPORT_PADDING,
          ),
          depth: position.depth,
          visible: position.visible,
        };
      })
      .filter(Boolean)
      .sort((first, second) => first.y - second.y);

    const placedLabels = [];

    labels.forEach((label) => {
      placedLabels.forEach((placed) => {
        const horizontalOverlap =
          Math.abs(label.x - placed.x) <
          (label.width + placed.width) / 2 + COLLISION_GAP;
        const verticalOverlap =
          Math.abs(label.y - placed.y) < LABEL_HEIGHT + COLLISION_GAP;

        if (horizontalOverlap && verticalOverlap) {
          label.y = placed.y + LABEL_HEIGHT + COLLISION_GAP;
        }
      });

      label.y = clamp(
        label.y,
        LABEL_HEIGHT / 2 + VIEWPORT_PADDING,
        size.height - LABEL_HEIGHT / 2 - VIEWPORT_PADDING,
      );

      placedLabels.push(label);
    });

    const smoothing = 1 - Math.exp(-Math.min(delta, 0.05) * 10);

    labels.forEach(({ element, planet, x, y, depth, visible }) => {
      const rendered =
        renderedPositions.current[planet.id] ||
        (renderedPositions.current[planet.id] = { x, y });

      rendered.x += (x - rendered.x) * smoothing;
      rendered.y += (y - rendered.y) * smoothing;

      element.style.transform = `translate3d(${rendered.x}px, ${rendered.y}px, 0) translate(-50%, -50%)`;
      element.style.opacity = visible ? "1" : "0";
      element.style.zIndex = String(1000 - Math.round((depth + 1) * 100));
    });
  });

  return null;
}

export default function PlanetTooltip({
  planet,
  labelRef,
  label,
  onPointerEnter,
  onPointerLeave,
}) {
  return (
    <div
      ref={labelRef}
      className={styles.planetLabel}
      style={{ "--planet-label-width": `${planet.labelWidth}px` }}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      {label}
    </div>
  );
}
