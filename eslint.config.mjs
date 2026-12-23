import comments from "@eslint-community/eslint-plugin-eslint-comments/configs";
import eslint from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const claudeSdk = {
  group: ["@anthropic-ai/*"],
  message:
    "Only src/server/claude.ts calls Claude, so nothing skips the rate limit, spending cap and cost log. Call a function from that file.",
};
const database = {
  group: ["drizzle-orm", "pg", "@neondatabase/*", "@electric-sql/*", "better-auth/adapters/*"],
  message: "Only src/server/db/ talks to the database. Add or call a function there.",
};

export default defineConfig(
  globalIgnores(["**/.next/", "**/next-env.d.ts", "**/coverage/"]),
  eslint.configs.recommended,
  tseslint.configs.strictTypeChecked,
  comments.recommended,
  // ESLint skips .jsx by default, but Next would still ship it.
  { files: ["**/*.jsx"] },
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      // A type assertion overrides the compiler, so parse or narrow instead. `as const` is still allowed.
      "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
      "@eslint-community/eslint-comments/require-description": "error",
      "no-restricted-imports": ["error", { patterns: [claudeSdk, database] }],
      // no-restricted-imports doesn't see `await import("...")`.
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "ImportExpression[source.value=/^(@anthropic-ai|drizzle-orm|pg|@neondatabase|@electric-sql|better-auth\\/adapters)\\b/]",
          message: "Import this statically, from src/server/claude.ts or src/server/db/ only.",
        },
        {
          selector: "ImportExpression:not([source.type='Literal'])",
          message:
            "Write the import path as a plain quoted string, so the rule above can check it.",
        },
      ],
    },
  },
  // Each exception lifts only its own ban.
  {
    files: ["src/server/claude.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [database] }] },
  },
  {
    files: ["src/server/db/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [claudeSdk] }] },
  },
);
