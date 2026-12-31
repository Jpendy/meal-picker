import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { getClaudeUsage, logClaudeCall } from "./db/claude-calls.ts";
import { createDatabase, migrateDatabase, type Database } from "./db/index.ts";
import { addFood } from "./db/pantry.ts";
import { addTestUser } from "./db/test-user.ts";
import { getMealOptions } from "./meals.ts";

const friedRice = {
  name: "Egg fried rice",
  description: "Rice and eggs in one pan.",
  mainIngredients: ["rice", "eggs"],
  minutes: 15,
};

// The SDK sends its requests with fetch, so replacing it means no test can reach Claude.
const fetchMock = vi.fn<typeof fetch>();
let database: Database;

function claudeAnswers(text: string, stopReason = "end_turn") {
  fetchMock.mockImplementation(() =>
    Promise.resolve(
      Response.json({
        type: "message",
        role: "assistant",
        content: [
          { type: "thinking", thinking: "", signature: "" },
          { type: "text", text },
        ],
        stop_reason: stopReason,
        usage: { input_tokens: 1000, output_tokens: 2000 },
      }),
    ),
  );
}

async function pastCalls(count: number, userId: string, minutesAgo: number, costUsd = 0) {
  const createdAt = new Date(Date.now() - minutesAgo * 60_000);
  const call = { userId, model: "test", inputTokens: 0, outputTokens: 0, costUsd, createdAt };
  for (let i = 0; i < count; i++) await logClaudeCall(database, call);
}

beforeEach(async () => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  claudeAnswers(JSON.stringify({ meals: [friedRice] }));

  database = createDatabase();
  await migrateDatabase(database);
  await addTestUser(database, "ann");
  await addTestUser(database, "bob");
  await addFood(database, "ann", "rice");
  await addFood(database, "ann", "eggs");
  await addFood(database, "bob", "tofu");
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("sends only this person's foods, returns the meals and logs the cost", async () => {
  expect(await getMealOptions(database, "ann")).toEqual({ ok: true, value: [friedRice] });

  const body = fetchMock.mock.calls[0]?.[1]?.body;
  expect(body).toContain("- eggs\\n- rice");
  expect(body).not.toContain("tofu");
  // 1000 tokens in at $0.10 a million, and 2000 out at $0.50 a million.
  const usage = await getClaudeUsage(database, "ann");
  expect(usage.userCallsLastDay).toBe(1);
  expect(usage.costLastDay).toBeCloseTo(0.0011, 8);
});

test("an empty pantry doesn't call Claude", async () => {
  await addTestUser(database, "cat");
  expect(await getMealOptions(database, "cat")).toEqual({ ok: true, value: [] });
  expect(fetchMock).not.toHaveBeenCalled();
});

test("an answer that was cut off is refused, but still logged", async () => {
  claudeAnswers('{"meals": [', "max_tokens");
  expect(await getMealOptions(database, "ann")).toMatchObject({ ok: false });
  expect((await getClaudeUsage(database, "ann")).userCallsLastDay).toBe(1);
});

test("an answer in the wrong shape never gets through", async () => {
  claudeAnswers(JSON.stringify({ meals: [{ name: "Mystery" }] }));
  await expect(getMealOptions(database, "ann")).rejects.toThrow();
});

test("an error from Claude becomes a message, and still counts", async () => {
  fetchMock.mockImplementation(() => Promise.reject(new Error("connection lost")));
  expect(await getMealOptions(database, "ann")).toMatchObject({ ok: false });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const usage = await getClaudeUsage(database, "ann");
  expect(usage.userCallsLastDay).toBe(1);
  expect(usage.costLastDay).toBeGreaterThan(0.002);
});

test.each([
  { limit: "5 calls a minute", calls: 5, userId: "ann", minutesAgo: 0, costUsd: 0 },
  { limit: "30 calls a day", calls: 30, userId: "ann", minutesAgo: 60, costUsd: 0 },
  { limit: "$0.50 a day for everyone", calls: 1, userId: "bob", minutesAgo: 60, costUsd: 0.5 },
  { limit: "$5 a month for everyone", calls: 1, userId: "bob", minutesAgo: 60 * 48, costUsd: 5 },
])("stops at $limit", async ({ calls, userId, minutesAgo, costUsd }) => {
  await pastCalls(calls, userId, minutesAgo, costUsd);
  const before = await getClaudeUsage(database, "ann");
  expect(await getMealOptions(database, "ann")).toMatchObject({ ok: false });
  expect(fetchMock).not.toHaveBeenCalled();
  expect(await getClaudeUsage(database, "ann")).toEqual(before);
});

test("calls made at the same moment can't get past a limit together", async () => {
  await Promise.all(Array.from({ length: 5 }, () => getMealOptions(database, "ann")));
  expect(fetchMock).toHaveBeenCalledTimes(5);
  fetchMock.mockClear();
  await Promise.all(Array.from({ length: 30 }, () => getMealOptions(database, "bob")));
  expect(fetchMock.mock.calls.length).toBeLessThanOrEqual(5);
});

test("a prompt never holds more than 100 foods", async () => {
  await addTestUser(database, "cat");
  for (let i = 100; i <= 200; i++) await addFood(database, "cat", `food ${String(i)}`);
  await getMealOptions(database, "cat");
  const body = fetchMock.mock.calls[0]?.[1]?.body;
  expect(body).toContain("food 199");
  expect(body).not.toContain("food 200");
});

test("calls just under every limit, by others or too long ago don't stop anyone", async () => {
  await pastCalls(4, "ann", 0);
  await pastCalls(25, "ann", 60, 0.01);
  await pastCalls(30, "bob", 0);
  await pastCalls(1, "ann", 60 * 24 * 31, 100);
  expect(await getMealOptions(database, "ann")).toMatchObject({ ok: true });
});
