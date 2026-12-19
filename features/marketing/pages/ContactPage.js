import { useTranslation } from "react-i18next";
import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  Mail,
  MapPin,
  ShieldCheck,
  Video,
} from "lucide-react";

import SecondaryPageLayout from "../components/SecondaryPageLayout";
import SeoHead from "../../../components/seo/SeoHead";

import {
  CONTACT_EMAIL,
  PRIVACY_EMAIL,
  BOOKING_URL,
} from "../../../lib/siteConfig";

import styles from "../styles/ContactPage.module.css";
import { captureAnalyticsEvent } from "../../../lib/analytics";

export default function ContactPage() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language || "en";

  return (
    <SecondaryPageLayout>
      <SeoHead
        title={`${t("Contact")} | Dealmine`}
        description={t(
          "Get in touch with Dealmine or schedule a call to discover how we can help your business.",
        )}
        path="/contact"
        pageLabel={t("Contact")}
      />

      <div className={styles.contactPage}>
        <header className={styles.intro}>
          <h1>{t("Let’s talk about your next opportunity.")}</h1>

          <p className={styles.description}>
            {t(
              "Have a question about Dealmine or want to explore how it could help your business? We'd love to hear from you.",
            )}
          </p>
        </header>

        <div className={styles.content}>
          <div className={styles.contactDetails}>
            <article className={styles.contactItem}>
              <div className={styles.contactIcon}>
                <Mail size={23} strokeWidth={1.5} aria-hidden="true" />
              </div>

              <div className={styles.contactText}>
                <h2>{t("Get in touch")}</h2>

                <p>
                  {t(
                    "For product questions, partnerships or early access, send us an email.",
                  )}
                </p>

                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className={styles.textLink}
                  onClick={() =>
                    captureAnalyticsEvent("contact_clicked", {
                      language,
                      button_location: "contact_page_product",
                    })
                  }
                >
                  {CONTACT_EMAIL}

                  <ArrowUpRight
                    size={14}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </a>
              </div>
            </article>

            <article className={styles.contactItem}>
              <div className={styles.contactIcon}>
                <ShieldCheck size={23} strokeWidth={1.5} aria-hidden="true" />
              </div>

              <div className={styles.contactText}>
                <h2>{t("Privacy enquiries")}</h2>

                <p>
                  {t(
                    "For questions about your data, privacy rights or requests to correct information.",
                  )}
                </p>

                <a
                  href={`mailto:${PRIVACY_EMAIL}?subject=${encodeURIComponent(
                    t("Privacy request"),
                  )}`}
                  className={styles.textLink}
                  onClick={() =>
                    captureAnalyticsEvent("contact_clicked", {
                      language,
                      button_location: "contact_page_privacy",
                    })
                  }
                >
                  {PRIVACY_EMAIL}

                  <ArrowUpRight
                    size={14}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </a>
              </div>
            </article>
          </div>

          <article className={styles.meetingCard}>
            <CalendarDays
              className={styles.meetingIcon}
              size={30}
              strokeWidth={1.4}
              aria-hidden="true"
            />

            <h2>{t("Discover Dealmine")}</h2>

            <p className={styles.meetingDescription}>
              {t(
                "Let's explore your business needs and discuss how Dealmine could support your commercial strategy.",
              )}
            </p>

            <div className={styles.meetingDetails}>
              <span>
                <Clock size={16} strokeWidth={1.6} aria-hidden="true" />

                {t("30 minutes")}
              </span>

              <span>
                <Video size={17} strokeWidth={1.6} aria-hidden="true" />

                {t("Online meeting")}
              </span>
            </div>

            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.primaryAction}
              onClick={() =>
                captureAnalyticsEvent("book_demo_clicked", {
                  language,
                  button_location: "contact_page",
                })
              }
            >
              {t("Schedule a call")}

              <ArrowUpRight size={17} strokeWidth={1.7} aria-hidden="true" />
            </a>

            <p className={styles.meetingNote}>
              {t("Free of charge. No commitment.")}
            </p>
          </article>
        </div>

        <div className={styles.location}>
          <MapPin size={17} strokeWidth={1.5} aria-hidden="true" />

          <span>{t("Based in Liège, Belgium.")}</span>
        </div>
      </div>
    </SecondaryPageLayout>
  );
}
