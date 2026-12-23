import { ESLint } from "eslint";
import { expect, test } from "vitest";

// Lints made-up code as if it were the home page, to prove the import bans fire.
async function brokenRules(code: string) {
  const results = await new ESLint().lintText(code, { filePath: "src/app/page.tsx" });
  return results.flatMap((result) => result.messages.map((message) => message.ruleId));
}

test.each([
  "@anthropic-ai/sdk",
  "drizzle-orm",
  "drizzle-orm/pg-core",
  "pg",
  "@neondatabase/serverless",
])("a page can't import %s", async (name) => {
  expect(await brokenRules(`export * from "${name}";`)).toContain("no-restricted-imports");
  expect(await brokenRules(`await import("${name}");`)).toContain("no-restricted-syntax");
  expect(await brokenRules(`await import(\`${name}\`);`)).toContain("no-restricted-syntax");
});

test("a page can import React", async () => {
  expect(await brokenRules(`export { useState } from "react";\n`)).toEqual([]);
});
