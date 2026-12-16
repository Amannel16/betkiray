import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import en from "./locales/en.json";
import am from "./locales/am.json";
import om from "./locales/om.json";
import ti from "./locales/ti.json";
import sid from "./locales/sid.json";

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "am", label: "Amharic", native: "አማርኛ" },
  { code: "om", label: "Oromo", native: "Afaan Oromoo" },
  { code: "ti", label: "Tigrigna", native: "ትግርኛ" },
  { code: "sid", label: "Sidamo", native: "Sidaamu Afoo" },
] as const;

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    lng: /^\/(am|om|ti|sid)$/.exec(location.pathname)?.[1] || (location.pathname === "/" ? "en" : undefined),
    resources: {
      en: { translation: en },
      am: { translation: am },
      om: { translation: om },
      ti: { translation: ti },
      sid: { translation: sid },
    },
    fallbackLng: "en",
    supportedLngs: SUPPORTED_LANGUAGES.map((l) => l.code),
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "lang",
    },
  });

export default i18n;
