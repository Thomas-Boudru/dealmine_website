import styles from "../../styles/landing/SectionFrame.module.css";

export default function SectionFrame({ children, className = "", id }) {
  return (
    <section id={id} className={`${styles.frame} ${className}`}>
      <div className={styles.guides} aria-hidden="true" />

      <div className={styles.content}>{children}</div>
    </section>
  );
}
