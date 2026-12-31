import { and, asc, eq } from "drizzle-orm";
import type { Database } from "./index.ts";
import { pantryFood } from "./schema.ts";

export async function listFoods(database: Database, userId: string) {
  const rows = await database
    .select({ name: pantryFood.name })
    .from(pantryFood)
    .where(eq(pantryFood.userId, userId))
    .orderBy(asc(pantryFood.name));
  return rows.map((row) => row.name);
}

export async function addFood(database: Database, userId: string, name: string) {
  await database.insert(pantryFood).values({ userId, name }).onConflictDoNothing();
}

export async function removeFood(database: Database, userId: string, name: string) {
  await database
    .delete(pantryFood)
    .where(and(eq(pantryFood.userId, userId), eq(pantryFood.name, name)));
}
