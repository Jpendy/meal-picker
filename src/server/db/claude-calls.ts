import { eq, gt, sql } from "drizzle-orm";
import type { Database } from "./index.ts";
import { claudeCall } from "./schema.ts";

/** How many calls this person made lately, and what everyone's calls cost. */
export async function getClaudeUsage(database: Database, userId: string) {
  const { createdAt, costUsd } = claudeCall;
  const byUser = sql`${claudeCall.userId} = ${userId}`;
  const lastMinute = sql`${createdAt} > now() - interval '1 minute'`;
  const lastDay = sql`${createdAt} > now() - interval '1 day'`;

  const [usage] = await database
    .select({
      userCallsLastMinute: sql`count(*) filter (where ${byUser} and ${lastMinute})`.mapWith(Number),
      userCallsLastDay: sql`count(*) filter (where ${byUser} and ${lastDay})`.mapWith(Number),
      costLastDay: sql`coalesce(sum(${costUsd}) filter (where ${lastDay}), 0)`.mapWith(Number),
      costLastMonth: sql`coalesce(sum(${costUsd}), 0)`.mapWith(Number),
    })
    .from(claudeCall)
    .where(gt(createdAt, sql`now() - interval '30 days'`));
  if (!usage) throw new Error("Counting Claude calls returned no row.");
  return usage;
}

type Call = typeof claudeCall.$inferInsert;

/** Returns the new row's id. */
export async function logClaudeCall(database: Database, call: Call) {
  const [row] = await database.insert(claudeCall).values(call).returning({ id: claudeCall.id });
  if (!row) throw new Error("Logging a Claude call returned no row.");
  return row.id;
}

export async function updateClaudeCall(
  database: Database,
  id: number,
  used: Pick<Call, "inputTokens" | "outputTokens" | "costUsd">,
) {
  await database.update(claudeCall).set(used).where(eq(claudeCall.id, id));
}

export async function deleteClaudeCall(database: Database, id: number) {
  await database.delete(claudeCall).where(eq(claudeCall.id, id));
}
