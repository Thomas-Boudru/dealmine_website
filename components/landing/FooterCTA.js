import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";
import { ArrowRight } from "lucide-react";
import FooterScene from "./FooterScene";
import { useEarlyAccess } from "../common/EarlyAccessContext";
import styles from "../../styles/landing/FooterCTA.module.css";

export default function FooterCTA({ onEarlyAccess }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { openEarlyAccess } = useEarlyAccess();

  function handleEarlyAccess() {
    if (onEarlyAccess) {
      onEarlyAccess({ source: "footer-cta" });
      return;
    }

    openEarlyAccess({
      source: "footer-cta",
      currentPage: router.asPath,
    });
  }

  return (
    <section
      id="early-access"
      className={styles.section}
      aria-labelledby="footer-cta-title"
    >
      <div className={styles.spaceBackground} />

      <div className={styles.transitionTop} />

      <div className={styles.transitionBottom} />

      <div className={styles.container}>
        <div className={styles.content}>
          <h2 id="footer-cta-title" className={styles.title}>
            {t("Your next opportunity is waiting to be")}{" "}
            <span className={styles.highlight}>{t("discovered.")}</span>
          </h2>

          <button
            type="button"
            className={styles.ctaButton}
            onClick={handleEarlyAccess}
          >
            {t("Get early access")}

            <ArrowRight size={20} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.visual}>
          <FooterScene />
        </div>
      </div>
    </section>
  );
}
