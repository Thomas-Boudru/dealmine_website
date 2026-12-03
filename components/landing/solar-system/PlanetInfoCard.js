import { useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import styles from "../../../styles/landing/solar-system/PlanetInfoCard.module.css";

const EDGE_PADDING = 16;
const CARD_GAP = 24;
const OBSTACLE_PADDING = 12;

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

function getOverflowScore(rect, width, height) {
  return (
    Math.max(EDGE_PADDING - rect.x, 0) +
    Math.max(EDGE_PADDING - rect.y, 0) +
    Math.max(rect.x + rect.width + EDGE_PADDING - width, 0) +
    Math.max(rect.y + rect.height + EDGE_PADDING - height, 0)
  );
}

function overlapsCircle(rect, circle) {
  const closestX = clamp(circle.x, rect.x, rect.x + rect.width);
  const closestY = clamp(circle.y, rect.y, rect.y + rect.height);
  const xDistance = circle.x - closestX;
  const yDistance = circle.y - closestY;

  return xDistance * xDistance + yDistance * yDistance < circle.radius ** 2;
}

function getConnectorPoint(anchor, rect) {
  return {
    x: clamp(anchor.x, rect.x, rect.x + rect.width),
    y: clamp(anchor.y, rect.y, rect.y + rect.height),
  };
}

export default function PlanetInfoCard({
  planet,
  planetIndex,
  containerRef,
  screenPositionsRef,
  onPointerEnter,
  onPointerLeave,
}) {
  const { t, i18n } = useTranslation();
  const cardRef = useRef(null);
  const [layout, setLayout] = useState(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const card = cardRef.current;

    if (!container || !card) return;

    function updateLayout() {
      const anchor = screenPositionsRef.current[planet.id];

      if (!anchor?.visible) return;

      const width = container.clientWidth;
      const height = container.clientHeight;
      const cardWidth = card.offsetWidth;
      const cardHeight = card.offsetHeight;
      const anchorRadius = Math.max(anchor.radius || 0, 8);

      const candidates = [
        {
          x: anchor.x + anchorRadius + CARD_GAP,
          y: anchor.y - cardHeight / 2,
        },
        {
          x: anchor.x - anchorRadius - CARD_GAP - cardWidth,
          y: anchor.y - cardHeight / 2,
        },
        {
          x: anchor.x - cardWidth / 2,
          y: anchor.y - anchorRadius - CARD_GAP - cardHeight,
        },
        {
          x: anchor.x - cardWidth / 2,
          y: anchor.y + anchorRadius + CARD_GAP,
        },
      ];

      const obstacles = Object.entries(screenPositionsRef.current)
        .filter(
          ([id, position]) =>
            id !== planet.id && position?.visible && position.radius,
        )
        .map(([, position]) => ({
          x: position.x,
          y: position.y,
          radius: position.radius + OBSTACLE_PADDING,
        }));

      obstacles.push({
        x: width / 2,
        y: height / 2,
        radius: Math.max(34, width / 34),
      });

      let bestCandidate = candidates[0];
      let bestScore = Number.POSITIVE_INFINITY;

      for (const candidate of candidates) {
        const rect = {
          ...candidate,
          width: cardWidth,
          height: cardHeight,
        };
        const overflowScore = getOverflowScore(rect, width, height) * 1000;
        const obstructionScore = obstacles.reduce(
          (score, obstacle) =>
            score + (overlapsCircle(rect, obstacle) ? 100 : 0),
          0,
        );
        const score = overflowScore + obstructionScore;

        if (score < bestScore) {
          bestScore = score;
          bestCandidate = candidate;
        }
      }

      const rect = {
        x: clamp(
          bestCandidate.x,
          EDGE_PADDING,
          Math.max(EDGE_PADDING, width - cardWidth - EDGE_PADDING),
        ),
        y: clamp(
          bestCandidate.y,
          EDGE_PADDING,
          Math.max(EDGE_PADDING, height - cardHeight - EDGE_PADDING),
        ),
        width: cardWidth,
        height: cardHeight,
      };
      const connector = getConnectorPoint(anchor, rect);

      setLayout({
        cardX: rect.x,
        cardY: rect.y,
        anchorX: anchor.x,
        anchorY: anchor.y,
        anchorRadius: anchorRadius + 7,
        connectorX: connector.x,
        connectorY: connector.y,
        width,
        height,
      });
    }

    updateLayout();

    const observer = new ResizeObserver(updateLayout);
    observer.observe(container);
    observer.observe(card);

    return () => observer.disconnect();
  }, [containerRef, i18n.resolvedLanguage, planet, screenPositionsRef]);

  const cardId = `planet-info-${planet.id}`;
  const titleId = `${cardId}-title`;

  return (
    <div className={styles.overlay}>
      {layout && (
        <svg
          className={styles.guide}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          aria-hidden="true"
        >
          <line
            className={styles.connector}
            x1={layout.anchorX}
            y1={layout.anchorY}
            x2={layout.connectorX}
            y2={layout.connectorY}
          />
          <circle
            className={styles.selectionHalo}
            cx={layout.anchorX}
            cy={layout.anchorY}
            r={layout.anchorRadius + 4}
          />
          <circle
            className={styles.selectionRing}
            cx={layout.anchorX}
            cy={layout.anchorY}
            r={layout.anchorRadius}
          />
        </svg>
      )}

      <article
        ref={cardRef}
        id={cardId}
        role="region"
        aria-labelledby={titleId}
        className={`${styles.card} ${layout ? styles.cardPositioned : ""}`}
        style={
          layout
            ? { left: `${layout.cardX}px`, top: `${layout.cardY}px` }
            : undefined
        }
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
      >
        <div className={styles.eyebrow}>
          {t("Data intelligence")} / {String(planetIndex + 1).padStart(2, "0")}
        </div>

        <h3 id={titleId} className={styles.title}>
          {t(planet.title)}
        </h3>

        <p className={styles.description}>{t(planet.description)}</p>

        <div className={styles.separator} aria-hidden="true" />

        <ul className={styles.dataTypes}>
          {planet.dataTypes.map((dataType) => (
            <li key={dataType} className={styles.dataType}>
              <span className={styles.plus} aria-hidden="true">
                +
              </span>
              <span>{t(dataType)}</span>
            </li>
          ))}
        </ul>

        <div className={styles.separator} aria-hidden="true" />

        <h4 className={styles.sourcesTitle}>{t("Data sources")}</h4>

        <div className={styles.sources}>
          {planet.sources.map((source) => (
            <span
              key={source.name}
              className={styles.source}
              data-source-status={source.status}
            >
              {t(source.name)}
            </span>
          ))}
        </div>
      </article>
    </div>
  );
}
