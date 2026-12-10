import {
  pgTable,
  uuid,
  text,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { users } from "./users.js";
import { tradingAccounts } from "./accounts.js";
import { sessionTypeEnum } from "./enums.js";

export const tradingSessions = pgTable(
  "trading_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    accountId: uuid("account_id")
      .notNull()
      .references(() => tradingAccounts.id, {
        onDelete: "restrict",
      }),

    sessionType: sessionTypeEnum("session_type").notNull(),

    startedAt: timestamp("started_at", {
      withTimezone: true,
    }).notNull(),

    endedAt: timestamp("ended_at", {
      withTimezone: true,
    }),

    notes: text("notes"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("trading_sessions_user_idx").on(table.userId),
    index("trading_sessions_account_idx").on(table.accountId),
    index("trading_sessions_started_idx").on(table.startedAt),

    uniqueIndex("trading_sessions_account_type_start_unique").on(
      table.accountId,
      table.sessionType,
      table.startedAt,
    ),
  ],
);
