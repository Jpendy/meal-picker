import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import {
  deleteClaudeCall,
  getClaudeUsage,
  logClaudeCall,
  updateClaudeCall,
} from "./db/claude-calls.ts";
import type { Database } from "./db/index.ts";

const model = "claude-haiku-5-5";
// Haiku 5.5's prices for prompts up to 100,000 tokens. Ours are far shorter.
const usdPerInputToken = 0.1 / 1_000_000;
const usdPerOutputToken = 0.5 / 1_000_000;

// The most one call can use. The pantry's caps keep prompts well under this many input tokens, and
// the output has room for some thinking as well as the answer. Together they cost under $0.003.
const maxInputTokens = 8000;
const maxOutputTokens = 4000;

// The reasons for these numbers are in docs/decisions.md.
const limits = { userCallsPerMinute: 5, userCallsPerDay: 30, usdPerDay: 0.5, usdPerMonth: 5 };

export type Result<Value> = { ok: true; value: Value } | { ok: false; message: string };

/** Asks Claude for an answer in the shape of `schema`. The only way this app calls Claude. */
export async function askClaude<Value>(
  database: Database,
  userId: string,
  request: { system: string; prompt: string; schema: z.ZodType<Value> },
): Promise<Result<Value>> {
  // Logged at the most it could cost before the limits are checked, so calls made at the same moment
  // count each other. If the call fails, the row stays, because it may still have cost money.
  const callId = await logClaudeCall(database, {
    userId,
    model,
    ...tokensAndCost(maxInputTokens, maxOutputTokens),
  });
  const refusal = await overLimit(database, userId);
  if (refusal) {
    await deleteClaudeCall(database, callId);
    return { ok: false, message: refusal };
  }

  const failed = { ok: false, message: "That didn't work. Try again in a moment." } as const;
  // No retries, so one row in the log is one request.
  const client = new Anthropic({ timeout: 30_000, maxRetries: 0 });
  let answer;
  try {
    answer = await client.messages.create({
      model,
      max_tokens: maxOutputTokens,
      system: request.system,
      messages: [{ role: "user", content: request.prompt }],
      output_config: { effort: "low", format: zodOutputFormat(request.schema) },
    });
  } catch (error) {
    if (!(error instanceof Anthropic.APIError)) throw error;
    console.error("Calling Claude failed:", error.message);
    return failed;
  }

  // Before the answer is checked, because an unusable answer costs money too.
  const { input_tokens: inputTokens, output_tokens: outputTokens } = answer.usage;
  await updateClaudeCall(database, callId, tokensAndCost(inputTokens, outputTokens));

  const text = answer.content.find((block) => block.type === "text")?.text;
  if (answer.stop_reason !== "end_turn" || text === undefined) {
    console.error("Claude gave no usable answer:", answer.stop_reason);
    return failed;
  }
  return { ok: true, value: request.schema.parse(JSON.parse(text)) };
}

function tokensAndCost(inputTokens: number, outputTokens: number) {
  const costUsd = inputTokens * usdPerInputToken + outputTokens * usdPerOutputToken;
  return { inputTokens, outputTokens, costUsd };
}

/** The reason to refuse a call that is already in the log, if there is one. */
async function overLimit(database: Database, userId: string) {
  const usage = await getClaudeUsage(database, userId);
  if (usage.costLastDay > limits.usdPerDay || usage.costLastMonth > limits.usdPerMonth) {
    return "Meal Picker has hit its spending limit for now. Try again later.";
  }
  if (usage.userCallsLastDay > limits.userCallsPerDay) {
    return "That's all the ideas for today. Try again tomorrow.";
  }
  if (usage.userCallsLastMinute > limits.userCallsPerMinute) {
    return "That was a lot at once. Try again in a minute.";
  }
  return undefined;
}
