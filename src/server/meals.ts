import { z } from "zod";
import { askClaude, type Result } from "./claude.ts";
import type { Database } from "./db/index.ts";
import { listFoods } from "./db/pantry.ts";
import { maxFoods } from "./pantry.ts";

const mealOption = z.object({
  name: z.string(),
  description: z.string().describe("One short, plain sentence"),
  mainIngredients: z.array(z.string()).describe("Foods from the list, without staples"),
  minutes: z.int().describe("Rough minutes from start to eating"),
});
export type MealOption = z.infer<typeof mealOption>;

const system = `You help a tired person decide what to make for dinner. They tell you what food is in the house, and you suggest 5 dinners.

They are cooking tonight without going to the store. Every main ingredient of a dinner has to be on their list, including any food its name mentions. You can assume staples: water, salt, pepper, oil, sugar and common dried spices.

Prefer dinners that take little effort and few dishes, and make them different from each other. If the list only makes fewer than 5 real dinners, suggest fewer. If it makes none, return an empty list.`;

/** Dinner ideas for the food this person has checked off. Empty if there isn't enough for one. */
export async function getMealOptions(
  database: Database,
  userId: string,
): Promise<Result<MealOption[]>> {
  // Foods saved at the same moment can take a pantry past its cap, so the prompt has its own.
  const foods = (await listFoods(database, userId)).slice(0, maxFoods);
  if (foods.length === 0) return { ok: true, value: [] };

  const answer = await askClaude(database, userId, {
    system,
    prompt: `Food in the house:\n${foods.map((food) => `- ${food}`).join("\n")}`,
    schema: z.object({ meals: z.array(mealOption) }),
  });
  return answer.ok ? { ok: true, value: answer.value.meals } : answer;
}
