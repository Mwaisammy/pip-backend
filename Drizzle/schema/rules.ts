import {
  pgTable,
  uuid,
  text,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { trades } from "./trades";
import { tradingRules } from "./strategies";
import { ruleCheckResultEnum } from "./enums";

export const tradeRuleChecks = pgTable(
  "trade_rule_checks",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    tradeId: uuid("trade_id")
      .notNull()
      .references(() => trades.id, { onDelete: "cascade" }),

    ruleId: uuid("rule_id")
      .notNull()
      .references(() => tradingRules.id, {
        onDelete: "restrict",
      }),

    result: ruleCheckResultEnum("result").notNull(),

    notes: text("notes"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("trade_rule_unique_idx").on(table.tradeId, table.ruleId),

    index("trade_rule_checks_trade_idx").on(table.tradeId),
    index("trade_rule_checks_rule_idx").on(table.ruleId),
  ],
);
