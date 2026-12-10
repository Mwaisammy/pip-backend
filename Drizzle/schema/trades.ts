import {
  pgTable,
  uuid,
  varchar,
  text,
  numeric,
  timestamp,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";

import { users } from "./users.js";
import { tradingAccounts } from "./accounts.js";
import { strategies } from "./strategies.js";
import { tradingSessions } from "./sessions.js";

import {
  tradeDirectionEnum,
  tradeStatusEnum,
  assetClassEnum,
  fillTypeEnum,
  attachmentTypeEnum,
} from "./enums.js";

export const trades = pgTable(
  "trades",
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

    strategyId: uuid("strategy_id").references(() => strategies.id, {
      onDelete: "set null",
    }),

    symbol: varchar("symbol", { length: 50 }).notNull(),

    assetClass: assetClassEnum("asset_class").notNull(),

    direction: tradeDirectionEnum("direction").notNull(),

    status: tradeStatusEnum("status").notNull().default("open"),

    timeframe: varchar("timeframe", { length: 30 }),

    openedAt: timestamp("opened_at", {
      withTimezone: true,
    }),

    closedAt: timestamp("closed_at", {
      withTimezone: true,
    }),

    plannedRiskAmount: numeric("planned_risk_amount", {
      precision: 20,
      scale: 8,
    }),

    plannedRiskPercentage: numeric("planned_risk_percentage", {
      precision: 10,
      scale: 4,
    }),

    notes: text("notes"),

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
  (table) => [
    index("trades_user_idx").on(table.userId),
    index("trades_account_idx").on(table.accountId),
    index("trades_strategy_idx").on(table.strategyId),
    index("trades_opened_at_idx").on(table.openedAt),
    index("trades_symbol_idx").on(table.symbol),
  ],
);

// A trade can belong to multiple market sessions.
export const tradeSessions = pgTable(
  "trade_sessions",
  {
    tradeId: uuid("trade_id")
      .notNull()
      .references(() => trades.id, { onDelete: "cascade" }),

    sessionId: uuid("session_id")
      .notNull()
      .references(() => tradingSessions.id, { onDelete: "cascade" }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.tradeId, table.sessionId],
    }),

    index("trade_sessions_session_idx").on(table.sessionId),
  ],
);

export const tradeFills = pgTable(
  "trade_fills",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    tradeId: uuid("trade_id")
      .notNull()
      .references(() => trades.id, { onDelete: "cascade" }),

    fillType: fillTypeEnum("fill_type").notNull(),

    quantity: numeric("quantity", {
      precision: 20,
      scale: 8,
    }).notNull(),

    price: numeric("price", {
      precision: 20,
      scale: 8,
    }).notNull(),

    commission: numeric("commission", {
      precision: 20,
      scale: 8,
    })
      .notNull()
      .default("0"),

    swap: numeric("swap", {
      precision: 20,
      scale: 8,
    })
      .notNull()
      .default("0"),

    executedAt: timestamp("executed_at", {
      withTimezone: true,
    }).notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("trade_fills_trade_idx").on(table.tradeId),
    index("trade_fills_executed_at_idx").on(table.executedAt),
  ],
);

export const tradeAttachments = pgTable(
  "trade_attachments",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    tradeId: uuid("trade_id")
      .notNull()
      .references(() => trades.id, { onDelete: "cascade" }),

    attachmentType: attachmentTypeEnum("attachment_type").notNull(),

    storageKey: varchar("storage_key", { length: 500 }).notNull(),

    caption: text("caption"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("trade_attachments_trade_idx").on(table.tradeId)],
);
