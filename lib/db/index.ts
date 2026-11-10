import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema/index.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is missing. Add the Supabase session pooler string (port 5432) to .env.local.");

// Reuse one pool across hot reloads in development.
const globalForDb = globalThis as unknown as { recrutaSql?: ReturnType<typeof postgres> };

// Use Supabase's session pooler (port 5432), not the transaction pooler (6543). postgres.js
// pipelines queries when every connection is busy, and the transaction pooler hangs on that.
if (url.includes(":6543/")) throw new Error("DATABASE_URL points at the transaction pooler (port 6543). Use the session pooler on port 5432.");
const sql = globalForDb.recrutaSql ?? postgres(url, { max: 5, idle_timeout: 20 });
if (process.env.NODE_ENV !== "production") globalForDb.recrutaSql = sql;

/**
 * Server-only database access. It connects as the database owner, so Row Level Security
 * doesn't apply here: every caller must check the user with requireUser() first.
 */
export const db = drizzle(sql, { schema, casing: "snake_case" });
