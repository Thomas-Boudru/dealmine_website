import { getImageProps } from "next/image";
import { useTranslation } from "react-i18next";
import { ArrowRight, Play } from "lucide-react";
import { useEarlyAccess } from "../common/EarlyAccessContext";

import styles from "../../styles/landing/Hero.module.css";

export default function Hero({ onEarlyAccess, onExplore }) {
  const { t } = useTranslation();
  const { openEarlyAccess } = useEarlyAccess();

  function handleEarlyAccess() {
    if (onEarlyAccess) {
      onEarlyAccess({ button_location: "hero" });
      return;
    }

    openEarlyAccess({ button_location: "hero" });
  }

  const commonImageProps = {
    alt: "",
    fill: true,
    sizes: "100vw",
    className: styles.backgroundImage,
    loading: "eager",
    fetchPriority: "high",
  };

  const {
    props: { srcSet: mobileSrcSet },
  } = getImageProps({
    ...commonImageProps,
    src: "/background/lunar-background-mobile.webp",
  });

  const { props: desktopProps } = getImageProps({
    ...commonImageProps,
    src: "/background/lunar-background.webp",
  });

  return (
    <section className={styles.hero} id="hero">
      <div className={styles.background}>
        <picture>
          <source
            media="(max-width: 768px)"
            srcSet={mobileSrcSet}
            sizes="100vw"
          />

          <img {...desktopProps} />
        </picture>
      </div>

      <div className={styles.overlay} />

      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.title}>
            <span className={styles.titleLine}>
              {t("Discover opportunities")}
            </span>

            <span className={styles.titleAccent}>
              {t("others miss.")}
            </span>
          </h1>

          <p className={styles.description}>
            {t(
              "DealMine brings company intelligence, buying signals, public tenders and competitive insights together in one AI-powered platform. Discover your next customers, understand your market and identify new business opportunities.",
            )}
          </p>

          <div className={styles.actions}>
            <button
              id="hero-early-access"
              type="button"
              className={styles.primaryButton}
              onClick={handleEarlyAccess}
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
