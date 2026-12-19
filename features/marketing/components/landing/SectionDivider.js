import styles from "../../styles/landing/SectionDivider.module.css";

export default function SectionDivider({ variant = "pattern" }) {
  if (variant === "line") {
    return <div className={styles.line} aria-hidden="true" />;
  }

  return <div className={styles.divider} aria-hidden="true" />;
}
