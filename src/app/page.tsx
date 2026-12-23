import { headers } from "next/headers";
import { getSignedInUser } from "../server/auth.ts";
import { SignInButton, SignOutButton } from "./auth-buttons.tsx";

export default async function HomePage() {
  const user = await getSignedInUser(await headers());

  return (
    <main>
      <h1>Meal Picker</h1>
      {user ? (
        <>
          <p>Signed in as {user.name}.</p>
          <SignOutButton />
        </>
      ) : (
        <>
          <p>Check off the food in the house and get a few dinner ideas.</p>
          <SignInButton />
        </>
      )}
    </main>
  );
}
