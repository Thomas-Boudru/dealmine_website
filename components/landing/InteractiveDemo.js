import { useTranslation } from "react-i18next";

import DemoFrame from "../demo/DemoFrame";

import styles from "../../styles/landing/InteractiveDemo.module.css";

export default function InteractiveDemo() {
  const { t } = useTranslation();

  return (
    <section id="interactive-demo" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.intro}>
          <h2 className={styles.title}>{t("See DealMine in action.")}</h2>
        </div>

        <DemoFrame />
      </div>
    </section>
  );
}
