import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { tradingStyleEnum, reviewPeriodEnum } from "./enums";

// Inside tradingPreferences:

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    // External identity from Clerk
    authUserId: varchar("auth_user_id", { length: 255 }).notNull().unique(),

    email: varchar("email", { length: 255 }).notNull(),

    fullName: varchar("full_name", { length: 255 }),

    timezone: varchar("timezone", { length: 100 }).notNull().default("UTC"),

    baseCurrency: varchar("base_currency", { length: 3 })
      .notNull()
      .default("USD"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [uniqueIndex("users_email_idx").on(table.email)],
);

export const tradingPreferences = pgTable(
  "trading_preferences",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    primaryTradingStyle: tradingStyleEnum("primary_trading_style"),

    tradingFrequency: varchar("trading_frequency", { length: 100 }),

    preferredMarkets: text("preferred_markets").array().notNull().default([]),

    reviewFrequency: reviewPeriodEnum("review_frequency"),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [uniqueIndex("trading_preferences_user_idx").on(table.userId)],
);
