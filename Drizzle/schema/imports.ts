import {
  pgTable,
  uuid,
  varchar,
  integer,
  text,
  jsonb,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

import { users } from "./users";
import { tradingAccounts } from "./accounts";

import { importStatusEnum, importRowStatusEnum } from "./enums";

export const importBatches = pgTable(
  "import_batches",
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

    fileName: varchar("file_name", { length: 255 }).notNull(),

    sourcePlatform: varchar("source_platform", { length: 100 }),

    status: importStatusEnum("status").notNull().default("pending"),

    totalRows: integer("total_rows").notNull().default(0),

    successfulRows: integer("successful_rows").notNull().default(0),

    failedRows: integer("failed_rows").notNull().default(0),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    completedAt: timestamp("completed_at", {
      withTimezone: true,
    }),
  },
  (table) => [
    index("import_batches_user_idx").on(table.userId),
    index("import_batches_account_idx").on(table.accountId),
  ],
);

export const importBatchRows = pgTable(
  "import_batch_rows",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    batchId: uuid("batch_id")
      .notNull()
      .references(() => importBatches.id, {
        onDelete: "cascade",
      }),

    rowNumber: integer("row_number").notNull(),

    rawData: jsonb("raw_data").$type<Record<string, unknown>>().notNull(),

    parsedData: jsonb("parsed_data").$type<Record<string, unknown>>(),

    status: importRowStatusEnum("status").notNull().default("pending"),

    errorMessage: text("error_message"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("import_batch_rows_batch_idx").on(table.batchId)],
);
