import styles from "../../../styles/landing/SolarSystem.module.css";

export default function PlanetTooltip({
  planet,
  labelRef,
  label,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  isActive,
  cardId,
}) {
  return (
    <button
      type="button"
      ref={labelRef}
      className={`${styles.planetLabel} ${
        isActive ? styles.planetLabelActive : ""
      }`}
      style={{ "--planet-label-width": `${planet.labelWidth}px` }}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={onFocus}
      onBlur={onBlur}
      aria-expanded={isActive}
      aria-controls={cardId}
    >
      {label}
    </button>
  );
}
