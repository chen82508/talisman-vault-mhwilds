import { DEFAULT_RULESET_VERSION, type HealthDto } from "@talisman-vault/shared";
import { Hono } from "hono";
import type { AppContext } from "../env";

export const healthRoutes = new Hono<AppContext>().get("/health", async (c) => {
  let database: HealthDto["database"] = "unavailable";
  try {
    await c.env.DB.prepare("SELECT 1").first();
    database = "ok";
  } catch {
    database = "unavailable";
  }

  const body: HealthDto = {
    status: database === "ok" ? "ok" : "degraded",
    version: c.env.RULESET_VERSION ?? DEFAULT_RULESET_VERSION,
    timestamp: Math.floor(Date.now() / 1000),
    database,
  };
  c.header("Cache-Control", "no-store");
  return c.json(body, database === "ok" ? 200 : 503);
});
