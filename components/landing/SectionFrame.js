import styles from "../../styles/landing/SectionFrame.module.css";

export default function SectionFrame({ children, className = "" }) {
  return <div className={`${styles.frame} ${className}`}>{children}</div>;
}
