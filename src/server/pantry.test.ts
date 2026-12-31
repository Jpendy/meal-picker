import { beforeEach, expect, test } from "vitest";
import { createDatabase, migrateDatabase, type Database } from "./db/index.ts";
import { listFoods } from "./db/pantry.ts";
import { addTestUser } from "./db/test-user.ts";
import { setFood } from "./pantry.ts";

let database: Database;

beforeEach(async () => {
  database = createDatabase();
  await migrateDatabase(database);
  await addTestUser(database, "ann");
  await addTestUser(database, "bob");
});

test("checking a food twice keeps one, however it's typed", async () => {
  await setFood(database, "ann", "Rice", true);
  await setFood(database, "ann", " rice ", true);
  expect(await listFoods(database, "ann")).toEqual(["rice"]);
});

test("one person's changes leave another person's pantry alone", async () => {
  await setFood(database, "ann", "rice", true);
  await setFood(database, "bob", "rice", true);
  await setFood(database, "bob", "rice", false);
  expect(await listFoods(database, "ann")).toEqual(["rice"]);
  expect(await listFoods(database, "bob")).toEqual([]);
});

test("a pantry stops at 100 foods", async () => {
  for (let i = 0; i < 100; i++) await setFood(database, "ann", `food ${String(i)}`, true);
  expect(await setFood(database, "ann", "one more", true)).toBe(false);
  expect(await listFoods(database, "ann")).toHaveLength(100);
});

test.each(["", "   ", "x".repeat(41), 7, null])("%j isn't a food", async (food) => {
  await expect(setFood(database, "ann", food, true)).rejects.toThrow();
});
