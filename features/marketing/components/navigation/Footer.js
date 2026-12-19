import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";

import FooterCTA from "../landing/FooterCTA";
import styles from "../../styles/navigation/Footer.module.css";
import FooterLanguageSelector from "../navigation/FooterLanguageSelector";
import { requestUseCaseNavigation } from "../../utils/useCaseNavigation";
import { captureAnalyticsEvent } from "../../../../lib/analytics";
import { useAnalyticsConsent } from "../../../../components/analytics/AnalyticsConsent";

const FOOTER_GROUPS = [
  {
    title: "Product",
    links: [
      {
        label: "Company intelligence",
        href: "/company-intelligence",
      },
      {
        label: "Buying signals",
        href: "/buying-signals",
      },
      {
        label: "Public tenders",
        href: "/public-tenders",
      },
      {
        label: "Competitive intelligence",
        href: "/competitive-intelligence",
      },
    ],
  },
  {
    title: "Use cases",
    links: [
      {
        label: "Software & ERP integrators",
        href: "/#use-cases-integrators",
        useCaseId: "integrators",
      },
      {
        label: "IT consulting & services",
        href: "/#use-cases-consulting",
        useCaseId: "consulting",
      },
      {
        label: "Cybersecurity & infrastructure",
        href: "/#use-cases-cybersecurity",
        useCaseId: "cybersecurity",
      },
      {
        label: "Software vendors & digital agencies",
        href: "/#use-cases-software",
        useCaseId: "software",
      },
    ],
  },
  {
    title: "Resources",
    links: [
      {
        label: "Interactive demo",
        href: "/#interactive-demo",
      },
      {
        label: "Market coverage",
        href: "/#market-coverage",
      },
      {
        label: "Data sources",
        href: "/#data-sources",
      },
      {
        label: "Pricing",
        href: "/#pricing",
      },
      {
        label: "FAQ",
        href: "/#faq",
      },
    ],
  },
  {
    title: "Company",
    links: [
      {
        label: "About Dealmine",
        href: "/about",
      },
      {
        label: "Contact",
        href: "/contact",
      },
      {
        label: "Privacy policy",
        href: "/privacy-policy",
      },
      {
        label: "Terms of service",
        href: "/terms-of-service",
      },
    ],
  },
];

export default function Footer({ onEarlyAccess }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { analyticsAvailable, openAnalyticsPreferences } =
    useAnalyticsConsent();

  const currentLanguage = router.locale || "en";

  return (
    <footer className={styles.footer}>
      <FooterCTA onEarlyAccess={onEarlyAccess} />

      <div className={styles.container}>
        <div className={styles.main}>
          <div className={styles.brand}>
            <Link href="/" className={styles.logo} aria-label="Dealmine">
              <Image
                src="/logo/logo.png"
                alt=""
                width={36}
                height={36}
                className={styles.logoImage}
              />

              <span className={styles.logoText}>dealmine</span>
            </Link>

            <p className={styles.description}>
              {t("Discover opportunities. Understand your market. Stay ahead.")}
            </p>
          </div>

          <nav
            className={styles.navigation}
            aria-label={t("Footer navigation")}
          >
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title} className={styles.group}>
                <h3 className={styles.groupTitle}>{t(group.title)}</h3>

                <ul className={styles.links}>
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className={styles.link}
                        onClick={() => {
                          if (link.useCaseId) {
                            requestUseCaseNavigation(link.useCaseId);
                          }

                          if (link.href === "/contact") {
                            captureAnalyticsEvent("contact_clicked", {
                              language: currentLanguage,
                              button_location: "footer",
                            });
                          }
                        }}
                      >
                        {t(link.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className={styles.bottom}>
          <p className={styles.copyright}>
            © {new Date().getFullYear()} Dealmine. {t("All rights reserved.")}
          </p>

          <div className={styles.preferences}>
            {analyticsAvailable && (
              <button
                type="button"
                className={styles.preferencesButton}
                onClick={openAnalyticsPreferences}
              >
                {t("Analytics preferences")}
              </button>
            )}

            <FooterLanguageSelector />
          </div>
        </div>
      </div>
    </footer>
  );
}
