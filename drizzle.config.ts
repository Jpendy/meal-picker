import { defineConfig } from "drizzle-kit";

// `pnpm db:generate` writes a migration from the schema. `pnpm dev` applies them to the local PGlite folder.
export default defineConfig({
  dialect: "postgresql",
  driver: "pglite",
  schema: "./src/server/db/schema.ts",
  out: "./drizzle",
  casing: "snake_case",
  dbCredentials: { url: ".pglite" },
});
