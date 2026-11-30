import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";

import FooterCTA from "../landing/FooterCTA";
import styles from "../../styles/navigation/Footer.module.css";

const FOOTER_GROUPS = [
  {
    title: "Product",
    links: [
      {
        label: "Opportunity discovery",
        href: "/#discover",
      },
      {
        label: "Company intelligence",
        href: "/#explore",
      },
      {
        label: "Market monitoring",
        href: "/#monitor",
      },
    ],
  },
  {
    title: "Use cases",
    links: [
      {
        label: "Software & ERP integrators",
        href: "/#integrators",
      },
      {
        label: "IT consulting & services",
        href: "/#consulting",
      },
      {
        label: "Cybersecurity & infrastructure",
        href: "/#cybersecurity",
      },
      {
        label: "Software vendors & digital agencies",
        href: "/#software",
      },
    ],
  },
  {
    title: "Resources",
    links: [
      {
        label: "Data sources",
        href: "/#data-sources",
      },
      {
        label: "Pricing",
        href: "/#pricing",
      },
    ],
  },
  {
    title: "Company",
    links: [
      {
        label: "Contact",
        href: "/contact",
      },
      {
        label: "Privacy policy",
        href: "/privacy",
      },
      {
        label: "Terms of service",
        href: "/terms",
      },
    ],
  },
];

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "nl", label: "Nederlands" },
];

export default function Footer({ onEarlyAccess }) {
  const { t } = useTranslation();
  const router = useRouter();

  const currentLanguage = router.locale || "en";

  const handleLanguageChange = (event) => {
    const locale = event.target.value;

    router.push(router.asPath, router.asPath, {
      locale,
      scroll: false,
    });
  };

  return (
    <footer className={styles.footer}>
      <FooterCTA onEarlyAccess={onEarlyAccess} />

      <div className={styles.container}>
        <div className={styles.main}>
          <div className={styles.brand}>
            <Link href="/" className={styles.logo} aria-label="DealMine">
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
                      <Link href={link.href} className={styles.link}>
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
            © {new Date().getFullYear()} DealMine. {t("All rights reserved.")}
          </p>

          <div className={styles.language}>
            <Globe size={16} strokeWidth={1.7} aria-hidden="true" />

            <select
              value={currentLanguage}
              onChange={handleLanguageChange}
              className={styles.languageSelect}
              aria-label={t("Select language")}
            >
              {LANGUAGES.map((language) => (
                <option key={language.code} value={language.code}>
                  {language.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </footer>
  );
}
