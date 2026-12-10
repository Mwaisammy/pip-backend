import {
  pgTable,
  uuid,
  text,
  jsonb,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

import { users } from "./users";
import { tradingAccounts } from "./accounts";
import { reviewPeriodEnum } from "./enums";

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    accountId: uuid("account_id").references(() => tradingAccounts.id, {
      onDelete: "set null",
    }),

    periodType: reviewPeriodEnum("period_type").notNull(),

    periodStart: timestamp("period_start", {
      withTimezone: true,
    }).notNull(),

    periodEnd: timestamp("period_end", {
      withTimezone: true,
    }).notNull(),

    summary: text("summary"),

    metrics: jsonb("metrics").$type<Record<string, unknown>>(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("reviews_user_idx").on(table.userId),
    index("reviews_account_idx").on(table.accountId),
    index("reviews_period_idx").on(table.periodStart, table.periodEnd),
  ],
);
