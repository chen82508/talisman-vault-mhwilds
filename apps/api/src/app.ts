import { Hono } from "hono";
import { cors } from "hono/cors";
import type { AppContext } from "./env";
import { ApiError } from "./lib/errors";
import { healthRoutes } from "./routes/health";

export const API_BASE_PATH = "/api/v1";

export const app = new Hono<AppContext>();

app.use(`${API_BASE_PATH}/*`, (c, next) =>
  cors({ origin: c.env.WEB_ORIGIN, credentials: true })(c, next),
);

app.route(API_BASE_PATH, healthRoutes);

app.notFound((c) =>
  c.json(new ApiError(404, "NOT_FOUND", `Route not found: ${c.req.path}`).toBody(), 404),
);

app.onError((err, c) => {
  if (err instanceof ApiError) return c.json(err.toBody(), err.status);
  console.error(err);
  return c.json(new ApiError(500, "INTERNAL_ERROR", "Unexpected server error.").toBody(), 500);
});
