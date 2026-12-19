import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";

import { ChevronDown, ArrowRight, Menu, X, Check, Globe } from "lucide-react";

import HeaderDropdown from "./HeaderDropdown";
import { useEarlyAccess } from "../../../early-access/EarlyAccessContext";

import styles from "../../styles/navigation/Header.module.css";
import { requestUseCaseNavigation } from "../../utils/useCaseNavigation";
import { captureAnalyticsEvent } from "../../../../lib/analytics";

const PRODUCT_LINKS = [
  {
    label: "Opportunity discovery",
    description: "Find your next customers and buying signals.",
    id: "discover",
    href: "/buying-signals",
    image: "/illustrations/navigation/discover.png",
  },
  {
    label: "Company intelligence",
    description: "Dig deeper into companies and their relationships.",
    id: "explore",
    href: "/company-intelligence",
    image: "/illustrations/navigation/explore.png",
  },
  {
    label: "Market monitoring",
    description: "Stay ahead of your market and competitors.",
    id: "monitor",
    href: "/competitive-intelligence",
    image: "/illustrations/navigation/monitor.png",
  },
];

const USE_CASE_LINKS = [
  {
    label: "Software & ERP integrators",
    description: "Find implementation and migration projects.",
    id: "integrators",
    image: "/illustrations/navigation/integrators.png",
  },
  {
    label: "IT consulting & services",
    description: "Identify emerging IT needs.",
    id: "consulting",
    image: "/illustrations/navigation/consulting.png",
  },
  {
    label: "Cybersecurity & infrastructure",
    description: "Discover security and infrastructure projects.",
    id: "cybersecurity",
    image: "/illustrations/navigation/cybersecurity.png",
  },
  {
    label: "Software vendors & digital agencies",
    description: "Find new customers for your solutions.",
    id: "software",
    image: "/illustrations/navigation/software.png",
  },
];

const NAVIGATION_LINKS = [
  { label: "Data sources", id: "data-sources" },
  { label: "Pricing", id: "pricing" },
  { label: "FAQ", id: "faq" },
];

const LANGUAGES = [
  {
    code: "en",
    label: "English",
    flag: "/flags/united-kingdom.svg",
  },
  {
    code: "fr",
    label: "Français",
    flag: "/flags/france.svg",
  },
  {
    code: "nl",
    label: "Nederlands",
    flag: "/flags/netherlands.svg",
  },
];

export default function Header({
  onEarlyAccess,
  onLogin,
  variant = "default",
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const { openEarlyAccess, openLogin } = useEarlyAccess();

  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [showEarlyAccess, setShowEarlyAccess] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const currentLanguage = router.locale || "en";
  const isDark = variant === "dark";

  const overlayVisible = Boolean(activeMenu) || mobileMenuOpen;

  const showMobileEarlyAccess = showEarlyAccess && !mobileMenuOpen;

  // Detect whether the hero CTA is still visible
  useEffect(() => {
    const heroButton = document.getElementById("hero-early-access");

    if (!heroButton) {
      setShowEarlyAccess(true);
      return;
    }

    const mobileQuery = window.matchMedia("(max-width: 1150px)");

    let observer;

    function createObserver() {
      observer?.disconnect();

      const headerHeight = mobileQuery.matches ? 60 : 65;

      observer = new IntersectionObserver(
        ([entry]) => {
          setShowEarlyAccess(
            !entry.isIntersecting &&
              entry.boundingClientRect.bottom <= headerHeight,
          );
        },
        {
          threshold: 0,
          rootMargin: `-${headerHeight}px 0px 0px 0px`,
        },
      );

      observer.observe(heroButton);
    }

    createObserver();

    mobileQuery.addEventListener("change", createObserver);

    return () => {
      observer?.disconnect();
      mobileQuery.removeEventListener("change", createObserver);
    };
  }, [router.asPath]);

  // Detect scroll position
  useEffect(() => {
    if (isDark) return undefined;

    function handleScroll() {
      setScrolled(window.scrollY > 24);
    }

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isDark]);

  // Close menus with Escape
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setActiveMenu(null);
        setMobileMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Close menus when navigating
  useEffect(() => {
    function handleRouteChange() {
      setActiveMenu(null);
      setMobileMenuOpen(false);
    }

    router.events.on("routeChangeStart", handleRouteChange);
    router.events.on("hashChangeStart", handleRouteChange);

    return () => {
      router.events.off("routeChangeStart", handleRouteChange);
      router.events.off("hashChangeStart", handleRouteChange);
    };
  }, [router.events]);

  // Close menus when switching between desktop and mobile
  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 1150px)");

    function handleBreakpointChange() {
      setActiveMenu(null);
      setMobileMenuOpen(false);
    }

    mobileQuery.addEventListener("change", handleBreakpointChange);

    return () => {
      mobileQuery.removeEventListener("change", handleBreakpointChange);
    };
  }, []);

  function closeMenus() {
    setActiveMenu(null);
    setMobileMenuOpen(false);
  }

  function closeDropdown(menu) {
    setActiveMenu((previous) => (previous === menu ? null : previous));
  }

  function toggleDropdown(menu) {
    setActiveMenu((previous) => (previous === menu ? null : menu));
  }

  function handleEarlyAccess() {
    closeMenus();

    const properties = {
      button_location: mobileMenuOpen ? "mobile_menu" : "header",
    };

    if (onEarlyAccess) {
      onEarlyAccess(properties);
      return;
    }

    openEarlyAccess(properties);
  }

  function handleLogin() {
    closeMenus();

    if (onLogin) {
      onLogin();
      return;
    }

    openLogin();
  }

  function handleLanguageChange(locale) {
    closeMenus();

    if (locale === currentLanguage) return;

    captureAnalyticsEvent("language_changed", {
      language: locale,
      previous_language: currentLanguage,
      button_location: "header",
    });

    router.push(router.asPath, router.asPath, {
      locale,
      scroll: false,
    });
  }

  return (
    <>
      {/* Background overlay */}
      <div
        className={`${styles.overlay} ${
          overlayVisible ? styles.overlayVisible : ""
        }`}
        onClick={closeMenus}
        aria-hidden="true"
      />

      <header
        className={[
          styles.header,
          scrolled || isDark ? styles.headerScrolled : "",
          isDark ? styles.headerSecondary : "",
          showMobileEarlyAccess ? styles.headerCtaVisible : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className={styles.container}>
          {/* Logo and desktop navigation */}
          <div className={styles.left}>
            <Link
              href="/"
              className={styles.logoLink}
              aria-label="Dealmine"
              onClick={closeMenus}
            >
              <Image
                src="/logo/logo.png"
                alt=""
                width={36}
                height={36}
                className={styles.logo}
                priority
              />

              <span className={styles.logoText}>dealmine</span>
            </Link>

            <nav
              className={styles.navigation}
              aria-label={t("Main navigation")}
            >
              <HeaderDropdown
                id="product"
                label="Product"
                items={PRODUCT_LINKS}
                isOpen={activeMenu === "product"}
                onOpen={() => setActiveMenu("product")}
                onClose={() => closeDropdown("product")}
                onToggle={() => toggleDropdown("product")}
                onNavigate={closeMenus}
              />

              <HeaderDropdown
                id="use-cases"
                label="Use cases"
                items={USE_CASE_LINKS}
                isOpen={activeMenu === "use-cases"}
                onOpen={() => setActiveMenu("use-cases")}
                onClose={() => closeDropdown("use-cases")}
                onToggle={() => toggleDropdown("use-cases")}
                onNavigate={(item) => {
                  closeMenus();
                  requestUseCaseNavigation(item.id);
                }}
              />

              {NAVIGATION_LINKS.map((item) => (
                <Link
                  key={item.id}
                  href={`/#${item.id}`}
                  className={styles.navLink}
                  onMouseEnter={() => setActiveMenu(null)}
                  onClick={closeMenus}
                >
                  {t(item.label)}
                </Link>
              ))}
            </nav>
          </div>

          {/* Desktop right navigation */}
          <div className={styles.actions}>
            <div
              className={styles.languageSelector}
              onMouseEnter={() => {
                if (window.matchMedia("(hover: hover)").matches) {
                  setActiveMenu("language");
                }
              }}
              onMouseLeave={() => closeDropdown("language")}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  closeDropdown("language");
                }
              }}
            >
              <button
                type="button"
                className={styles.languageButton}
                aria-label={t("Select language")}
                aria-expanded={activeMenu === "language"}
                aria-controls="language-navigation"
                onClick={() => toggleDropdown("language")}
              >
                <Globe size={16} strokeWidth={1.7} />

                {currentLanguage.toUpperCase()}

                <ChevronDown
                  size={13}
                  className={`${styles.chevron} ${
                    activeMenu === "language" ? styles.chevronOpen : ""
                  }`}
                />
              </button>

              <div
                id="language-navigation"
                className={`${styles.languageWrapper} ${
                  activeMenu === "language" ? styles.languageWrapperOpen : ""
                }`}
                inert={activeMenu !== "language"}
              >
                <div className={styles.languageContent}>
                  {LANGUAGES.map((language) => (
                    <button
                      key={language.code}
                      type="button"
                      className={styles.languageOption}
                      onClick={() => handleLanguageChange(language.code)}
                      aria-current={
                        currentLanguage === language.code ? "true" : undefined
                      }
                    >
                      <Image
                        src={language.flag}
                        alt=""
                        width={22}
                        height={22}
                        className={styles.flag}
                        unoptimized
                      />

                      <span>{language.label}</span>

                      {currentLanguage === language.code && (
                        <Check size={14} className={styles.languageCheck} />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              className={styles.login}
                onClick={handleLogin}
            >
              {t("Log in")}
            </button>

            {/* Desktop early access CTA */}
            <div
              className={`${styles.ctaWrapper} ${
                showEarlyAccess ? styles.ctaWrapperVisible : ""
              }`}
              inert={!showEarlyAccess}
            >
              <button
                type="button"
                className={styles.cta}
                onClick={handleEarlyAccess}
              >
                {t("Get early access")}
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Mobile header actions */}
          <div className={styles.mobileHeaderActions}>
            {/* Mobile early access CTA */}
            <div
              className={`${styles.mobileCtaWrapper} ${
                showMobileEarlyAccess ? styles.mobileCtaWrapperVisible : ""
              }`}
              inert={!showMobileEarlyAccess}
            >
              <button
                type="button"
                className={`${styles.cta} ${styles.mobileHeaderCta}`}
                onClick={handleEarlyAccess}
              >
                {t("Get early access")}
              </button>
            </div>

            {/* Mobile menu toggle */}
            <button
              type="button"
              className={styles.mobileToggle}
              onClick={() => {
                setActiveMenu(null);
                setMobileMenuOpen((previous) => !previous);
              }}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? t("Close menu") : t("Open menu")}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            className={styles.mobileMenu}
            aria-label={t("Main navigation")}
          >
            {/* Product links */}
            <div className={styles.mobileGroup}>
              <span className={styles.mobileGroupTitle}>{t("Product")}</span>

              {PRODUCT_LINKS.map((item) => (
                <Link
                  key={item.id}
                  href={item.href || `/#${item.id}`}
                  className={styles.mobileLink}
                  onClick={closeMenus}
                >
                  <Image
                    src={item.image}
                    alt=""
                    width={32}
                    height={32}
                    className={styles.mobileIllustration}
                  />

                  {t(item.label)}
                </Link>
              ))}
            </div>

            {/* Use case links */}
            <div className={styles.mobileGroup}>
              <span className={styles.mobileGroupTitle}>{t("Use cases")}</span>

              {USE_CASE_LINKS.map((item) => (
                <Link
                  key={item.id}
                  href={`/#use-cases-${item.id}`}
                  className={styles.mobileLink}
                  onClick={() => {
                    closeMenus();
                    requestUseCaseNavigation(item.id);
                  }}
                >
                  <Image
                    src={item.image}
                    alt=""
                    width={32}
                    height={32}
                    className={styles.mobileIllustration}
                  />

                  {t(item.label)}
                </Link>
              ))}
            </div>

            {/* Other navigation links */}
            <div className={styles.mobileGroup}>
              {NAVIGATION_LINKS.map((item) => (
                <Link
                  key={item.id}
                  href={`/#${item.id}`}
                  className={styles.mobileLink}
                  onClick={closeMenus}
                >
                  {t(item.label)}
                </Link>
              ))}
            </div>

            {/* Mobile language selector */}
            <div className={styles.mobileLanguages}>
              {LANGUAGES.map((language) => (
                <button
                  key={language.code}
                  type="button"
                  onClick={() => handleLanguageChange(language.code)}
                  className={
                    currentLanguage === language.code
                      ? styles.activeLanguage
                      : ""
                  }
                  aria-current={
                    currentLanguage === language.code ? "true" : undefined
                  }
                >
                  <Image
                    src={language.flag}
                    alt=""
                    width={22}
                    height={22}
                    className={styles.flag}
                    unoptimized
                  />

                  <span>{language.code.toUpperCase()}</span>
                </button>
              ))}
            </div>

            {/* Mobile menu actions */}
            <div className={styles.mobileActions}>
              <button
                type="button"
                className={styles.mobileLogin}
                onClick={handleLogin}
              >
                {t("Log in")}
              </button>

              <button
                type="button"
                className={styles.cta}
                onClick={handleEarlyAccess}
              >
                {t("Get early access")}
                <ArrowRight size={14} />
              </button>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
