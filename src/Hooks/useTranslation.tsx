import { getItemAsync, setItemAsync } from "expo-secure-store";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { I18nManager } from "react-native";
import { LocaleConfig } from "react-native-calendars";

interface Translation {
  [key: string]: string;
}

interface Translations {
  [key: string]: Translation;
}

interface TranslationContextType {
  language: string;
  translate: (key: string, params?: Record<string, any>) => string;
  switchLanguage: (newLanguage: string) => Promise<void>;
}

// Calendar Configuration
LocaleConfig.locales["en"] = {
  monthNames: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  monthNamesShort: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
  dayNames: [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ],
  dayNamesShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  today: "Today",
};

LocaleConfig.locales["ar"] = {
  monthNames: [
    "يناير",
    "فبراير",
    "مارس",
    "إبريل",
    "مايو",
    "يونيو",
    "يوليو",
    "أغسطس",
    "سبتمبر",
    "أكتوبر",
    "نوفمبر",
    "ديسمبر",
  ],
  monthNamesShort: [
    "يناير",
    "فبراير",
    "مارس",
    "إبريل",
    "مايو",
    "يونيو",
    "يوليو",
    "أغسطس",
    "سبتمبر",
    "أكتوبر",
    "نوفمبر",
    "ديسمبر",
  ],
  dayNames: ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"],
  dayNamesShort: ["احد", "اثن", "ثلا", "ارب", "خمي", "جمع", "سبت"],
  today: "اليوم",
};

const translations: Translations = {
  ar: {
    Done: "تم",
    "Select an option": "اختر خياراً",
  },
};

const TranslationContext = createContext<TranslationContextType | undefined>(
  undefined,
);

interface TranslationProviderProps {
  children: ReactNode;
}

export const TranslationProvider: React.FC<TranslationProviderProps> = ({
  children,
}) => {
  const [language, setLanguage] = useState("en");

  const translate = useCallback(
    (key: string, params?: Record<string, any>) => {
      const translationMap = translations[language];
      let result =
        translationMap && translationMap[key] ? translationMap[key] : key;

      LocaleConfig.defaultLocale = language === "ar" ? "ar" : "en";

      if (params) {
        Object.keys(params).forEach(placeholder => {
          const val = params[placeholder];
          const regex = new RegExp(`{${placeholder}}`, "g");
          result = result.replace(regex, String(val));
        });
      }
      return result;
    },
    [language],
  );

  const switchLanguage = async (newLanguage: string) => {
    try {
      await setItemAsync("language", newLanguage);
      setLanguage(newLanguage);

      const isRTL = newLanguage === "ar";
      I18nManager.allowRTL(isRTL);
      I18nManager.forceRTL(isRTL);
    } catch (error) {
      console.error("Failed to switch language:", error);
    }
  };

  useEffect(() => {
    const loadSavedLanguage = async () => {
      try {
        const lang = await getItemAsync("language");
        if (lang) {
          setLanguage(lang);
          const isRTL = lang === "ar";
          I18nManager.allowRTL(isRTL);
          I18nManager.forceRTL(isRTL);
        }
      } catch {
        setLanguage("en");
      }
    };
    loadSavedLanguage();
  }, []);

  const value = React.useMemo(
    () => ({
      language,
      translate,
      switchLanguage,
    }),
    [language, translate],
  );

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = (): TranslationContextType => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error("useTranslation must be used within a TranslationProvider");
  }
  return context;
};
