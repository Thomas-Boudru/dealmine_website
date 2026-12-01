import styles from "../../styles/landing/SectionDivider.module.css";

export default function SectionDivider() {
  return (
    <div className={styles.divider} aria-hidden="true">
      <div className={styles.container} />
    </div>
  );
}
