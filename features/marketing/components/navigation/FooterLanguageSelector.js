import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import Image from "next/image";
import { Globe, ChevronDown, Check } from "lucide-react";

import styles from "../../styles/navigation/FooterLanguageSelector.module.css";
import { captureAnalyticsEvent } from "../../../../lib/analytics";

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

export default function FooterLanguageSelector() {
  const router = useRouter();
  const { t } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);

  const selectorRef = useRef(null);
  const buttonRef = useRef(null);

  const currentLanguage = router.locale || "en";

  const selectedLanguage =
    LANGUAGES.find((language) => language.code === currentLanguage) ||
    LANGUAGES[0];

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event) {
      if (!selectorRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleLanguageChange(locale) {
    setIsOpen(false);

    if (locale === currentLanguage) return;

    captureAnalyticsEvent("language_changed", {
      language: locale,
      previous_language: currentLanguage,
      button_location: "footer",
    });

    router.push(router.asPath, router.asPath, {
      locale,
      scroll: false,
    });
  }

  return (
    <div className={styles.selector} ref={selectorRef}>
      {/* Desktop language selector */}
      <div
        className={styles.desktop}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsOpen(false);
          }
        }}
      >
        <button
          ref={buttonRef}
          type="button"
          className={`${styles.trigger} ${isOpen ? styles.triggerActive : ""}`}
          onClick={() => setIsOpen((previous) => !previous)}
          aria-label={`${t("Select language")}: ${selectedLanguage.label}`}
          aria-expanded={isOpen}
          aria-controls="footer-language-options"
        >
          <Globe size={16} strokeWidth={1.6} />

          <span>{selectedLanguage.label}</span>

          <ChevronDown
            size={12}
            strokeWidth={1.8}
            className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}
          />
        </button>

        <div
          id="footer-language-options"
          className={`${styles.dropdown} ${isOpen ? styles.dropdownOpen : ""}`}
          inert={!isOpen}
        >
          {LANGUAGES.map((language) => (
            <button
              key={language.code}
              type="button"
              className={`${styles.option} ${
                currentLanguage === language.code ? styles.optionActive : ""
              }`}
              onClick={() => {
                buttonRef.current?.focus();
                handleLanguageChange(language.code);
              }}
              aria-current={
                currentLanguage === language.code ? "true" : undefined
              }
            >
              <Image
                src={language.flag}
                alt=""
                width={20}
                height={20}
                className={styles.flag}
                unoptimized
              />

              <span>{language.label}</span>

              {currentLanguage === language.code && (
                <Check size={13} className={styles.check} />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Native mobile language selector */}
      <div className={styles.mobile}>
        <Globe size={16} strokeWidth={1.6} />

        <span>{selectedLanguage.label}</span>

        <ChevronDown size={12} strokeWidth={1.8} />

        <select
          className={styles.nativeSelect}
          value={currentLanguage}
          onChange={(event) => handleLanguageChange(event.target.value)}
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
  );
}
