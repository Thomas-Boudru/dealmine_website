import styles from "../../../styles/landing/SolarSystem.module.css";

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
