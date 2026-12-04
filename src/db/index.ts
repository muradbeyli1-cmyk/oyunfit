import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __arenaDbTablesInitialized?: Promise<void>;
};

const initSql = `
CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "email" text NOT NULL,
  "password_hash" text NOT NULL,
  "role" text DEFAULT 'parent' NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_idx" ON "users" ("email");

CREATE TABLE IF NOT EXISTS "sessions" (
  "token" text PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL,
  "expires_at" timestamp NOT NULL
);

CREATE TABLE IF NOT EXISTS "profiles" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL,
  "name" text NOT NULL,
  "gender" text NOT NULL,
  "birth_year" integer NOT NULL,
  "avatar" text DEFAULT '🦊' NOT NULL,
  "coins" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "profiles_user_idx" ON "profiles" ("user_id");

CREATE TABLE IF NOT EXISTS "game_results" (
  "id" serial PRIMARY KEY NOT NULL,
  "profile_id" integer NOT NULL,
  "game_id" text NOT NULL,
  "category" text NOT NULL,
  "level" integer DEFAULT 1 NOT NULL,
  "score" integer NOT NULL,
  "raw_score" integer NOT NULL,
  "correct" integer DEFAULT 0 NOT NULL,
  "wrong" integer DEFAULT 0 NOT NULL,
  "total" integer DEFAULT 0 NOT NULL,
  "duration_sec" integer DEFAULT 0 NOT NULL,
  "played_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "results_profile_idx" ON "game_results" ("profile_id");
CREATE INDEX IF NOT EXISTS "results_game_idx" ON "game_results" ("game_id");

CREATE TABLE IF NOT EXISTS "norms" (
  "id" serial PRIMARY KEY NOT NULL,
  "age" integer NOT NULL,
  "gender" text NOT NULL,
  "skill" text NOT NULL,
  "mean" real NOT NULL,
  "sd" real NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "norms_unique_idx" ON "norms" ("age", "gender", "skill");
`;

function getPool(): Pool {
  if (!globalForDb.__arenaNextJsPostgresqlPool) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error("DATABASE_URL is required");
    }
    const rawPool = new Pool({
      connectionString: databaseUrl,
    });

    globalForDb.__arenaDbTablesInitialized = rawPool
      .query(initSql)
      .then(() => {})
      .catch((err) => {
        console.error("DB init error:", err);
      });

    globalForDb.__arenaNextJsPostgresqlPool = new Proxy(rawPool, {
      get(target, prop, receiver) {
        if (prop === "query") {
          return async (...args: any[]) => {
            if (globalForDb.__arenaDbTablesInitialized) {
              await globalForDb.__arenaDbTablesInitialized;
            }
            return (target.query as any)(...args);
          };
        }
        const val = Reflect.get(target, prop, receiver);
        return typeof val === "function" ? val.bind(target) : val;
      },
    });
  }
  return globalForDb.__arenaNextJsPostgresqlPool;
}

export const pool = new Proxy({} as Pool, {
  get(_, prop) {
    return (getPool() as any)[prop];
  },
});

export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(_, prop) {
    return (drizzle(getPool()) as any)[prop];
  },
});
