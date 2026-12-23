import { betterAuth } from "better-auth";
import { authAdapter, getDatabase, type Database } from "./db/index.ts";

// Better Auth reads BETTER_AUTH_SECRET and BETTER_AUTH_URL itself.
function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is missing. See .env.example.`);
  return value;
}

/** Google is the only way in, and no plugins are on. See docs/decisions.md. */
export function createAuth(database: Database) {
  return betterAuth({
    database: authAdapter(database),
    // Renewing a session sends a new cookie, which a server component can't set, so a renewed
    // session would still end when its first cookie does. One fixed length keeps both in step.
    session: { expiresIn: 60 * 60 * 24 * 90, disableSessionRefresh: true },
    socialProviders: {
      google: {
        clientId: requiredEnv("GOOGLE_CLIENT_ID"),
        clientSecret: requiredEnv("GOOGLE_CLIENT_SECRET"),
      },
    },
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

// Made on first use, so `next build` doesn't need the secrets or open the database.
export function getAuth() {
  auth ??= createAuth(getDatabase());
  return auth;
}

/** The signed-in user for a request, or null. */
export async function getSignedInUser(headers: Headers) {
  const session = await getAuth().api.getSession({ headers });
  return session?.user ?? null;
}
