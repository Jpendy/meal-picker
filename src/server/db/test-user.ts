import type { Database } from "./index.ts";
import { user } from "./schema.ts";

/** For tests: a user for other rows to belong to. */
export async function addTestUser(database: Database, id: string) {
  await database.insert(user).values({ id, name: "Test Person", email: `${id}@example.com` });
}
