import { defineConfig } from "drizzle-kit";

// Migrations are generated here and applied to D1 by Wrangler (see apps/api/wrangler.jsonc).
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/schema.ts",
  out: "./migrations",
});
