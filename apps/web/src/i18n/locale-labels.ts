import type { Locale } from "@talisman-vault/shared";

/**
 * Locale names shown in the language switcher, written in each locale's own script.
 * This is a UI translation file: non-English text is allowed here (see CLAUDE.md).
 */
export const LOCALE_LABELS: Record<Locale, { short: string; long: string }> = {
  en: { short: "EN", long: "English" },
  "zh-TW": { short: "繁中", long: "繁體中文" },
  ja: { short: "日本語", long: "日本語" },
};
