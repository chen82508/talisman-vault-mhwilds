import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { DEFAULT_LOCALE, MESSAGES } from "./src/i18n/messages";

/**
 * Fill index.html placeholders from the default locale's bundle, so the first paint
 * (and crawlers) get the right <html lang>, <title>, and description before React runs.
 */
function defaultLocaleHtml(): Plugin {
  const m = MESSAGES[DEFAULT_LOCALE];
  return {
    name: "default-locale-html",
    transformIndexHtml: (html) =>
      html
        .replaceAll("%APP_LANG%", DEFAULT_LOCALE)
        .replaceAll("%APP_TITLE%", m.meta.siteTitle)
        .replaceAll("%APP_DESCRIPTION%", m.meta.description),
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), defaultLocaleHtml()],
  server: {
    port: 5173,
    // Forward API calls to the local Worker (`pnpm dev:api`).
    proxy: { "/api": "http://localhost:8787" },
  },
});
