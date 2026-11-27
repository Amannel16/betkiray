import en from "./locales/en.json" with { type: "json" };
import am from "./locales/am.json" with { type: "json" };
import om from "./locales/om.json" with { type: "json" };
import ti from "./locales/ti.json" with { type: "json" };
import sid from "./locales/sid.json" with { type: "json" };

export const SUPPORTED_LANGUAGES = ["en", "am", "om", "ti", "sid"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const resources = {
  en: { translation: en },
  am: { translation: am },
  om: { translation: om },
  ti: { translation: ti },
  sid: { translation: sid },
} as const;

export { en, am, om, ti, sid };
