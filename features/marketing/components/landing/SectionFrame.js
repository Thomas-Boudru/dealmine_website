import styles from "../../styles/landing/SectionFrame.module.css";

export default function SectionFrame({
  children,
  className = "",
  fadeBottom = false,
}) {
  return (
    <div
      className={[styles.frame, fadeBottom ? styles.fadeBottom : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}
