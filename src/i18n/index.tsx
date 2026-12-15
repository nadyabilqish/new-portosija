import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { en, type TranslationKey } from "./en";
import { id } from "./id";

export type Language = "en" | "id";

export const LANGUAGES: Array<{ value: Language; labelKey: TranslationKey }> = [
  { value: "en", labelKey: "language.en" },
  { value: "id", labelKey: "language.id" },
];

const STORAGE_KEY = "sija:lang";
const dictionaries: Record<Language, Partial<Record<TranslationKey, string>>> = { en, id };

export type Translate = (
  key: TranslationKey,
  vars?: Record<string, string | number>,
) => string;

interface LanguageValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translate;
}

const LanguageContext = createContext<LanguageValue | null>(null);

function detectLanguage(): Language {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "id") return stored;
  } catch {
    // Storage can be unavailable in private modes; fall through to detection.
  }
  const browser = window.navigator.language?.toLowerCase() ?? "";
  return browser.startsWith("id") ? "id" : "en";
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(detectLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Persistence is best-effort.
    }
  }, [language]);

  const setLanguage = useCallback((next: Language) => setLanguageState(next), []);

  const t = useCallback<Translate>(
    (key, vars) => {
      const template = dictionaries[language][key] ?? en[key] ?? key;
      return interpolate(template, vars);
    },
    [language],
  );

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

function useLanguageContext(): LanguageValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useT must be used inside a LanguageProvider.");
  }
  return context;
}

export function useT() {
  return useLanguageContext();
}

export type { TranslationKey };
