import {
  pgTable,
  uuid,
  varchar,
  numeric,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

import { users } from "./users";
import { accountTypeEnum, accountStatusEnum } from "./enums";

export const tradingAccounts = pgTable(
  "trading_accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    name: varchar("name", { length: 100 }).notNull(),

    accountType: accountTypeEnum("account_type").notNull(),

    broker: varchar("broker", { length: 150 }),

    accountNumber: varchar("account_number", { length: 100 }),

    currency: varchar("currency", { length: 3 }).notNull().default("USD"),

    initialBalance: numeric("initial_balance", {
      precision: 20,
      scale: 8,
    }).notNull(),

    status: accountStatusEnum("status").notNull().default("active"),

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
  (table) => [index("trading_accounts_user_idx").on(table.userId)],
);
