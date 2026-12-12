import type { Locale, LocalizedNames } from "./types";

/** Pick the display name for a locale from any localized record. */
export function pickLocalizedName(record: LocalizedNames, locale: Locale): string {
  switch (locale) {
    case "ja":
      return record.nameJa;
    case "zh-TW":
      return record.nameZhTw;
    default:
      return record.nameEn;
  }
}
