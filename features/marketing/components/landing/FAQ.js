import { useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Plus, Minus, ArrowUpRight } from "lucide-react";

import { FAQ_ITEMS } from "../../data/faq";

import styles from "../../styles/landing/FAQ.module.css";
import FAQOrbits from "./FAQOrbits";
import { captureAnalyticsEvent } from "../../../../lib/analytics";

export default function FAQ() {
  const { t, i18n } = useTranslation();

  const [openQuestion, setOpenQuestion] = useState(null);

  function toggleQuestion(questionId) {
    setOpenQuestion((current) => (current === questionId ? null : questionId));
  }

  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-title">
      <div className={styles.container}>
        <div className={styles.introduction}>
          <span className={styles.eyebrow}>{t("FAQ")}</span>

          <h2 id="faq-title" className={styles.title}>
            {t("Frequently asked questions.")}
          </h2>

          <p className={styles.description}>
            {t("Everything you need to know about Dealmine.")}
          </p>

          <div className={styles.contact}>
            <p className={styles.contactTitle}>{t("Still have questions?")}</p>

            <p className={styles.contactDescription}>
              {t("We're here to help.")}
            </p>

            <Link
              href="/contact"
              className={styles.contactLink}
              onClick={() =>
                captureAnalyticsEvent("contact_clicked", {
                  language: i18n.resolvedLanguage || i18n.language || "en",
                  button_location: "faq",
                })
              }
            >
              {t("Get in touch")}

              <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className={styles.questions}>
          {FAQ_ITEMS.map((item) => {
            const isOpen = openQuestion === item.id;

            const questionId = `faq-question-${item.id}`;
            const answerId = `faq-answer-${item.id}`;

            return (
              <div
                key={item.id}
                className={`${styles.item} ${isOpen ? styles.itemOpen : ""}`}
              >
                <h3 className={styles.questionHeading}>
                  <button
                    id={questionId}
                    type="button"
                    className={styles.question}
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => toggleQuestion(item.id)}
                  >
                    <span>{t(item.question)}</span>

                    <span className={styles.questionIcon} aria-hidden="true">
                      {isOpen ? (
                        <Minus size={19} strokeWidth={1.5} />
                      ) : (
                        <Plus size={19} strokeWidth={1.5} />
                      )}
                    </span>
                  </button>
                </h3>

                <div
                  id={answerId}
                  className={styles.answer}
                  aria-labelledby={questionId}
                  aria-hidden={!isOpen}
                >
                  <div className={styles.answerInner}>
                    <p className={styles.answerText}>{t(item.answer)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
