import {
  LOCALES,
  pickLocalizedName,
  type Locale,
  type LocalizedNames,
} from "@talisman-vault/shared";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_LOCALE, MESSAGES, type Messages } from "./messages";

const STORAGE_KEY = "talisman-vault.locale";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  /** UI strings for the current locale. */
  m: Messages;
  /** Display name of a localized game data record in the current locale. */
  name: (record: LocalizedNames) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function initialLocale(): Locale {
  const stored = typeof localStorage === "undefined" ? null : localStorage.getItem(STORAGE_KEY);
  return LOCALES.find((l) => l === stored) ?? DEFAULT_LOCALE;
}

/** Provides the active locale for both UI strings and game data names. */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const m = MESSAGES[locale];

  // Keep <html lang> and the meta description in step with the locale
  // (drives locale-specific fonts and screen reader pronunciation).
  useEffect(() => {
    document.documentElement.lang = locale;
    document.querySelector('meta[name="description"]')?.setAttribute("content", m.meta.description);
  }, [locale, m]);

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, m, name: (record) => pickLocalizedName(record, locale) }),
    [locale, setLocale, m],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside <LocaleProvider>.");
  return ctx;
}
