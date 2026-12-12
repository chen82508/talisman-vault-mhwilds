import { describe, expect, it } from "vitest";
import { app } from "./app";
import type { Env } from "./env";

function envWith(db: Partial<D1Database>): Env {
  return {
    DB: db as D1Database,
    RULESET_VERSION: "base-v1",
    WEB_ORIGIN: "http://localhost:5173",
  };
}

const workingDb = {
  prepare: () => ({ first: async () => ({ 1: 1 }) }) as unknown as D1PreparedStatement,
};
const brokenDb = {
  prepare: () => {
    throw new Error("D1 unavailable");
  },
};

describe("GET /api/v1/health", () => {
  it("reports ok when D1 responds", async () => {
    const res = await app.request("/api/v1/health", {}, envWith(workingDb));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ status: "ok", version: "base-v1", database: "ok" });
  });

  it("reports degraded when D1 fails", async () => {
    const res = await app.request("/api/v1/health", {}, envWith(brokenDb));
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ status: "degraded", database: "unavailable" });
  });
});

describe("error envelope", () => {
  it("wraps unknown routes", async () => {
    const res = await app.request("/api/v1/missing", {}, envWith(workingDb));
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      error: { code: "NOT_FOUND", message: "Route not found: /api/v1/missing" },
    });
  });
});
