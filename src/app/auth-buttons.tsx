"use client";

import { createAuthClient } from "better-auth/client";
import { useRouter } from "next/navigation";

const authClient = createAuthClient();

export function SignInButton() {
  return (
    <button
      type="button"
      onClick={() => void authClient.signIn.social({ provider: "google", callbackURL: "/" })}
    >
      Sign in with Google
    </button>
  );
}

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        void authClient.signOut().then(() => {
          router.refresh();
        });
      }}
    >
      Sign out
    </button>
  );
}
