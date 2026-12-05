import Header from "../navigation/Header";
import Footer from "../navigation/Footer";

import styles from "../../styles/common/SecondaryPageLayout.module.css";

export default function SecondaryPageLayout({ children, width = "wide" }) {
  return (
    <div className={styles.page}>
      <Header variant="dark" />

      <main className={styles.main}>
        <div
          className={`${styles.frame} ${
            width === "reading" ? styles.readingFrame : ""
          }`}
        >
          {children}
        </div>
      </main>

      <Footer />
    </div>
  );
}
