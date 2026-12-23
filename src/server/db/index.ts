import { PGlite } from "@electric-sql/pglite";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "./schema.ts";

// Dev and tests run PGlite, real Postgres inside Node. Neon's driver comes with the deploy.
// `pnpm dev` applies migrations to this folder first. drizzle.config.ts names it too.
const localDataDir = ".pglite";

/** With no folder, the database lives in memory, as tests want. */
export function createDatabase(dataDir?: string) {
  return drizzle({ client: new PGlite(dataDir), schema, casing: "snake_case" });
}

export type Database = ReturnType<typeof createDatabase>;

// PGlite allows one open copy of a folder. Kept on globalThis, so a hot reload in dev reuses it.
declare global {
  var localDatabase: Database | undefined;
}

export function getDatabase() {
  globalThis.localDatabase ??= createDatabase(localDataDir);
  return globalThis.localDatabase;
}

export async function migrateDatabase(database: Database) {
  await migrate(database, { migrationsFolder: "drizzle" });
}

/** How Better Auth reads and writes its tables. */
export function authAdapter(database: Database) {
  return drizzleAdapter(database, { provider: "pg", schema });
}
