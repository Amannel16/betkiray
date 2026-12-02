import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";

import en from "./en";
import am from "./am";
import om from "./om";
import ti from "./ti";
import sid from "./sid";

const STORAGE_KEY = "betkiray.lang";

export async function initI18n() {
  const stored = (await AsyncStorage.getItem(STORAGE_KEY)) ?? "en";
  await i18n
    .use(initReactI18next)
    .init({
      compatibilityJSON: "v3",
      resources: { en: { t: en }, am: { t: am }, om: { t: om }, ti: { t: ti }, sid: { t: sid } },
      lng: stored,
      fallbackLng: "en",
      defaultNS: "t",
      interpolation: { escapeValue: false },
    });
}

export async function setLanguage(lang: string) {
  await AsyncStorage.setItem(STORAGE_KEY, lang);
  await i18n.changeLanguage(lang);
}

export const LANGS = [
  { code: "en", label: "English" },
  { code: "am", label: "አማርኛ" },
  { code: "om", label: "Afaan Oromoo" },
  { code: "ti", label: "ትግርኛ" },
  { code: "sid", label: "Sidaamu" },
];

export default i18n;
