import { beforeAll, expect, test } from "vitest";
import { createAuth } from "./auth.ts";
import { createDatabase, migrateDatabase } from "./db/index.ts";

process.env.BETTER_AUTH_SECRET = "test-secret-that-is-at-least-32-characters";
process.env.GOOGLE_CLIENT_ID = "test-client";
process.env.GOOGLE_CLIENT_SECRET = "test-secret";

const database = createDatabase();
const auth = createAuth(database);

beforeAll(async () => {
  await migrateDatabase(database);
});

// Signing in with Google writes a user, their Google account and a session.
// This proves the schema has every column Better Auth uses, on real Postgres.
test("a Google sign-in's rows can be written and read back", async () => {
  const { internalAdapter } = await auth.$context;
  const created = await internalAdapter.createOAuthUser(
    { name: "Test Person", email: "test@example.com", emailVerified: true },
    { providerId: "google", accountId: "google-123", accessToken: "token" },
  );
  const session = await internalAdapter.createSession(created.user.id);
  const days = (session.expiresAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000);
  expect(Math.round(days)).toBe(90);

  const found = await internalAdapter.findSession(session.token);
  expect(found?.user.email).toBe("test@example.com");
  expect(await internalAdapter.findAccounts(created.user.id)).toEqual([
    expect.objectContaining({ providerId: "google", accountId: "google-123" }),
  ]);
});

test("a request with no session cookie has no user", async () => {
  expect(await auth.api.getSession({ headers: new Headers() })).toBeNull();
});
