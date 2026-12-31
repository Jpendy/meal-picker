import { headers } from "next/headers";
import { getSignedInUser } from "../server/auth.ts";
import { getDatabase } from "../server/db/index.ts";
import { listFoods } from "../server/db/pantry.ts";
import { SignInButton, SignOutButton } from "./auth-buttons.tsx";
import { MealPicker } from "./meal-picker.tsx";

export default async function HomePage() {
  const user = await getSignedInUser(await headers());

  return (
    <main>
      <header>
        <h1>Meal Picker</h1>
        {user && <SignOutButton />}
      </header>
      {user ? (
        <MealPicker savedFoods={await listFoods(getDatabase(), user.id)} />
      ) : (
        <>
          <p>Check off the food in the house and get a few dinner ideas.</p>
          <SignInButton />
        </>
      )}
    </main>
  );
}
