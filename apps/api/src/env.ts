/** Worker bindings and variables (see wrangler.jsonc and .dev.vars). */
export interface Env {
  DB: D1Database;
  RULESET_VERSION: string;
  WEB_ORIGIN: string;
}

export type AppContext = { Bindings: Env };
