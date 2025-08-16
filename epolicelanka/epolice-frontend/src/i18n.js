import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// ✅ Import translations directly from src/locales
import en from "./locales/en/translation.json";
import si from "./locales/si/translation.json";
import ta from "./locales/ta/translation.json";

// Load saved language from localStorage (or default to English)
const savedLang = localStorage.getItem("preferredLang") || "en";

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      si: { translation: si },
      ta: { translation: ta },
    },
    lng: savedLang,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
