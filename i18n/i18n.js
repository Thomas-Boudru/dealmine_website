import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import english from "../locales/en.json";
import french from "../locales/fr.json";
import dutch from "../locales/nl.json";

const resources = {
  en: { translation: english },
  fr: { translation: french },
  nl: { translation: dutch },
};

export const supportedLanguages = ["en", "fr", "nl"];

export function createI18nInstance(locale) {
  const instance = createInstance();

  instance.use(initReactI18next).init({
    resources,
    lng: supportedLanguages.includes(locale) ? locale : "en",
    fallbackLng: "en",
    supportedLngs: supportedLanguages,
    defaultNS: "translation",
    interpolation: {
      escapeValue: false,
    },
    initImmediate: false,
  });

  return instance;
}
