import { ArrowLeft, Search } from "lucide-react";

import styles from "../../../styles/demo/DemoSearchToolbar.module.css";

export default function DemoSearchToolbar({
  text,
  onBack,
  backLabel,
  decorative = false,
}) {
  return (
    <header className={styles.toolbar}>
      {decorative ? (
        <span className={styles.back} aria-hidden="true">
          <ArrowLeft size={20} strokeWidth={2} />
        </span>
      ) : (
        <button
          type="button"
          className={styles.back}
          onClick={onBack}
          aria-label={backLabel}
        >
          <ArrowLeft size={20} strokeWidth={2} aria-hidden="true" />
        </button>
      )}

      <div className={styles.field} aria-hidden={decorative || undefined}>
        <Search size={19} strokeWidth={1.6} aria-hidden="true" />
        <span>{text}</span>
      </div>
    </header>
  );
}
