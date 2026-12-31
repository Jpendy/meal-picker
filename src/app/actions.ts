"use server";

import { headers } from "next/headers";
import { getSignedInUser } from "../server/auth.ts";
import { getDatabase } from "../server/db/index.ts";
import { getMealOptions } from "../server/meals.ts";
import { setFood } from "../server/pantry.ts";

async function requireUserId() {
  const user = await getSignedInUser(await headers());
  if (!user) throw new Error("Not signed in.");
  return user.id;
}

// Anyone can send these any arguments, whatever the types here say. setFood parses them.
export async function setFoodAction(food: string, have: boolean) {
  return setFood(getDatabase(), await requireUserId(), food, have);
}

export async function getMealOptionsAction() {
  return getMealOptions(getDatabase(), await requireUserId());
}
