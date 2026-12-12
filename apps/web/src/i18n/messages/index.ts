import type { Locale } from "@talisman-vault/shared";
import { en, type Messages } from "./en";
import { ja } from "./ja";
import { zhTW } from "./zh-TW";

export type { Messages };

export const MESSAGES: Record<Locale, Messages> = { en, ja, "zh-TW": zhTW };

/** Locale used on first visit, before the user picks one. */
export const DEFAULT_LOCALE: Locale = "ja";
