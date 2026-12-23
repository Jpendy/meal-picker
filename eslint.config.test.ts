import { ESLint } from "eslint";
import { describe, expect, test } from "vitest";

// Lints made-up code as if it were the given file, to prove the import bans fire.
async function brokenRules(code: string, filePath: string) {
  const results = await new ESLint().lintText(code, { filePath });
  return results.flatMap((result) => result.messages.map((message) => message.ruleId));
}

async function expectBanned(name: string, filePath: string) {
  expect(await brokenRules(`export * from "${name}";\n`, filePath)).toContain(
    "no-restricted-imports",
  );
  expect(await brokenRules(`await import("${name}");\n`, filePath)).toContain(
    "no-restricted-syntax",
  );
  expect(await brokenRules(`await import(\`${name}\`);\n`, filePath)).toContain(
    "no-restricted-syntax",
  );
}

async function expectAllowed(name: string, filePath: string) {
  expect(await brokenRules(`export * from "${name}";\n`, filePath)).toEqual([]);
}

const claudeSdk = ["@anthropic-ai/sdk"];
const database = [
  "drizzle-orm",
  "drizzle-orm/pg-core",
  "pg",
  "@neondatabase/serverless",
  "@electric-sql/pglite",
  "better-auth/adapters/drizzle",
];

describe.each(["src/app/page.tsx", "src/server/auth.ts"])("%s", (filePath) => {
  test.each([...claudeSdk, ...database])("can't import %s", async (name) => {
    await expectBanned(name, filePath);
  });
});

describe("src/server/db/", () => {
  const filePath = "src/server/db/index.ts";
  test.each(database)("can import %s", async (name) => {
    await expectAllowed(name, filePath);
  });
  test.each(claudeSdk)("can't import %s", async (name) => {
    await expectBanned(name, filePath);
  });
});

test("a page can import React", async () => {
  await expectAllowed("react", "src/app/page.tsx");
});
