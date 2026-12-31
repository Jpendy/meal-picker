import {
  boolean,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

// First, the tables Better Auth needs. Its adapter finds each column by the property name here, and
// `casing: "snake_case"` gives the database its own names, such as email_verified.

// With the time zone stored, a time reads back the same whatever zone the server runs in.
const time = () => timestamp({ withTimezone: true });

const timestamps = {
  createdAt: time().notNull().defaultNow(),
  updatedAt: time()
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const user = pgTable("user", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  ...timestamps,
});

export const session = pgTable(
  "session",
  {
    id: text().primaryKey(),
    token: text().notNull().unique(),
    expiresAt: time().notNull(),
    ipAddress: text(),
    userAgent: text(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (table) => [index().on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: time(),
    refreshTokenExpiresAt: time(),
    scope: text(),
    password: text(),
    ...timestamps,
  },
  // Better Auth doesn't ask for the unique pair, but one Google account must not belong to two users.
  (table) => [index().on(table.userId), unique().on(table.providerId, table.accountId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: time().notNull(),
    ...timestamps,
  },
  (table) => [index().on(table.identifier)],
);

/** The foods each person has checked off. */
export const pantryFood = pgTable(
  "pantry_food",
  {
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.name] })],
);

/** Every call to Claude, written before it is sent. The limits and the spending cap count these. */
export const claudeCall = pgTable(
  "claude_call",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    model: text().notNull(),
    inputTokens: integer().notNull(),
    outputTokens: integer().notNull(),
    // One token can cost a ten-millionth of a dollar.
    costUsd: numeric({ precision: 12, scale: 8, mode: "number" }).notNull(),
    createdAt: time().notNull().defaultNow(),
  },
  (table) => [index().on(table.createdAt)],
);
