import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const url = process.env.DIRECT_URL;
if (!url) throw new Error("DIRECT_URL is missing. Add the Supabase session pooler string (port 5432) to .env.local.");

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema/index.ts",
  out: "./lib/db/migrations",
  dbCredentials: { url },
  // Only manage our tables; Supabase owns auth, storage and the rest.
  schemaFilter: ["public"],
  strict: true,
  verbose: true,
});
