import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  index,
  check,
} from "drizzle-orm/pg-core";

import { sql } from "drizzle-orm";

import { users } from "./users";
import { trades } from "./trades";
import { tradingSessions } from "./sessions";

import { emotionTypeEnum, checkinTimingEnum } from "./enums";

export const psychologyRecords = pgTable(
  "psychology_records",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    sessionId: uuid("session_id").references(() => tradingSessions.id, {
      onDelete: "cascade",
    }),

    tradeId: uuid("trade_id").references(() => trades.id, {
      onDelete: "cascade",
    }),

    timing: checkinTimingEnum("timing").notNull(),

    emotion: emotionTypeEnum("emotion").notNull(),

    intensity: integer("intensity"),

    confidenceLevel: integer("confidence_level"),

    notes: text("notes"),

    recordedAt: timestamp("recorded_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("psychology_user_idx").on(table.userId),
    index("psychology_session_idx").on(table.sessionId),
    index("psychology_trade_idx").on(table.tradeId),

    check(
      "psychology_intensity_check",
      sql`${table.intensity} IS NULL OR (${table.intensity} BETWEEN 1 AND 5)`,
    ),

    check(
      "psychology_confidence_check",
      sql`${table.confidenceLevel} IS NULL OR (${table.confidenceLevel} BETWEEN 1 AND 5)`,
    ),

    check(
      "psychology_association_check",
      sql`${table.sessionId} IS NOT NULL OR ${table.tradeId} IS NOT NULL`,
    ),
  ],
);
