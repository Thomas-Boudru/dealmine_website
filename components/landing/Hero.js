import Image from "next/image";
import { useTranslation } from "react-i18next";
import { ArrowRight, Play } from "lucide-react";

import styles from "../../styles/landing/Hero.module.css";

export default function Hero({ onEarlyAccess, onExplore }) {
  const { t } = useTranslation();

  return (
    <section className={styles.hero} id="hero">
      <div className={styles.background}>
        <Image
          src="/background/hero.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.backgroundImage}
        />
      </div>

      <div className={styles.overlay} />

      <div className={styles.container}>
        <div className={styles.content}>
          {/*<p className={styles.eyebrow}>{t("Sales & Market Intelligence")}</p>*/}

          <h1 className={styles.title}>
            <span className={styles.titleLine}>{t("Find opportunities.")}</span>

            <span className={styles.titleAccent}>
              {t("Not just companies.")}
            </span>
          </h1>

          <p className={styles.description}>
            {t(
              "Discover your next customers, uncover buying signals and understand your competitive landscape — all in one intelligent platform.",
            )}
          </p>

          <div className={styles.actions}>
            <button
              id="hero-early-access"
              type="button"
              className={styles.primaryButton}
              onClick={onEarlyAccess}
            >
              {t("Get early access")}
              <ArrowRight size={19} />
            </button>

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={onExplore}
            >
              <Play size={16} />
              {t("See how it works")}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
