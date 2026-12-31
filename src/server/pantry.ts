import { z } from "zod";
import type { Database } from "./db/index.ts";
import { addFood, listFoods, removeFood } from "./db/pantry.ts";

// These two caps keep a prompt to Claude short, and so cheap.
export const maxFoods = 100;
const foodName = z.string().trim().toLowerCase().min(1).max(40);

/** Checks a food on or off. Returns false if the pantry is full. */
export async function setFood(database: Database, userId: string, food: unknown, have: unknown) {
  const name = foodName.parse(food);
  if (!z.boolean().parse(have)) {
    await removeFood(database, userId, name);
    return true;
  }
  if ((await listFoods(database, userId)).length >= maxFoods) return false;
  await addFood(database, userId, name);
  return true;
}
