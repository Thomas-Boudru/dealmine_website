import styles from "../../styles/landing/SectionFrame.module.css";

export default function SectionFrame({ children, className = "", id }) {
  return (
    <div id={id} className={`${styles.frame} ${className}`}>
      {children}
    </div>
  );
}
