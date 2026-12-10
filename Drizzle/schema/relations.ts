import { relations } from "drizzle-orm";

import { users, tradingPreferences } from "./users.js";
import { tradingAccounts } from "./accounts.js";
import { strategies, tradingRules } from "./strategies.js";
import { tradingSessions } from "./sessions.js";
import {
  trades,
  tradeSessions,
  tradeFills,
  tradeAttachments,
} from "./trades.js";
import { psychologyRecords } from "./psychology.js";
import { tradeRuleChecks } from "./rules.js";
import { importBatches, importBatchRows } from "./imports.js";
import { reviews } from "./reviews.js";

// Users
export const usersRelations = relations(users, ({ one, many }) => ({
  preferences: one(tradingPreferences),
  accounts: many(tradingAccounts),
  strategies: many(strategies),
  rules: many(tradingRules),
  sessions: many(tradingSessions),
  trades: many(trades),
  psychologyRecords: many(psychologyRecords),
  importBatches: many(importBatches),
  reviews: many(reviews),
}));

// Preferences
export const tradingPreferencesRelations = relations(
  tradingPreferences,
  ({ one }) => ({
    user: one(users, {
      fields: [tradingPreferences.userId],
      references: [users.id],
    }),
  }),
);

// Accounts
export const tradingAccountsRelations = relations(
  tradingAccounts,
  ({ one, many }) => ({
    user: one(users, {
      fields: [tradingAccounts.userId],
      references: [users.id],
    }),
    trades: many(trades),
    sessions: many(tradingSessions),
    imports: many(importBatches),
    reviews: many(reviews),
  }),
);

// Strategies
export const strategiesRelations = relations(strategies, ({ one, many }) => ({
  user: one(users, {
    fields: [strategies.userId],
    references: [users.id],
  }),
  trades: many(trades),
}));

// Rules
export const tradingRulesRelations = relations(
  tradingRules,
  ({ one, many }) => ({
    user: one(users, {
      fields: [tradingRules.userId],
      references: [users.id],
    }),
    checks: many(tradeRuleChecks),
  }),
);

// Sessions
export const tradingSessionsRelations = relations(
  tradingSessions,
  ({ one, many }) => ({
    user: one(users, {
      fields: [tradingSessions.userId],
      references: [users.id],
    }),
    account: one(tradingAccounts, {
      fields: [tradingSessions.accountId],
      references: [tradingAccounts.id],
    }),
    tradeSessions: many(tradeSessions),
    psychologyRecords: many(psychologyRecords),
  }),
);

// Trades
export const tradesRelations = relations(trades, ({ one, many }) => ({
  user: one(users, {
    fields: [trades.userId],
    references: [users.id],
  }),
  account: one(tradingAccounts, {
    fields: [trades.accountId],
    references: [tradingAccounts.id],
  }),
  strategy: one(strategies, {
    fields: [trades.strategyId],
    references: [strategies.id],
  }),
  tradeSessions: many(tradeSessions),
  fills: many(tradeFills),
  attachments: many(tradeAttachments),
  psychologyRecords: many(psychologyRecords),
  ruleChecks: many(tradeRuleChecks),
}));

// Trade-session join table
export const tradeSessionsRelations = relations(tradeSessions, ({ one }) => ({
  trade: one(trades, {
    fields: [tradeSessions.tradeId],
    references: [trades.id],
  }),
  session: one(tradingSessions, {
    fields: [tradeSessions.sessionId],
    references: [tradingSessions.id],
  }),
}));

// Fills
export const tradeFillsRelations = relations(tradeFills, ({ one }) => ({
  trade: one(trades, {
    fields: [tradeFills.tradeId],
    references: [trades.id],
  }),
}));

// Attachments
export const tradeAttachmentsRelations = relations(
  tradeAttachments,
  ({ one }) => ({
    trade: one(trades, {
      fields: [tradeAttachments.tradeId],
      references: [trades.id],
    }),
  }),
);

// Psychology
export const psychologyRecordsRelations = relations(
  psychologyRecords,
  ({ one }) => ({
    user: one(users, {
      fields: [psychologyRecords.userId],
      references: [users.id],
    }),
    trade: one(trades, {
      fields: [psychologyRecords.tradeId],
      references: [trades.id],
    }),
    session: one(tradingSessions, {
      fields: [psychologyRecords.sessionId],
      references: [tradingSessions.id],
    }),
  }),
);

// Rule checks
export const tradeRuleChecksRelations = relations(
  tradeRuleChecks,
  ({ one }) => ({
    trade: one(trades, {
      fields: [tradeRuleChecks.tradeId],
      references: [trades.id],
    }),
    rule: one(tradingRules, {
      fields: [tradeRuleChecks.ruleId],
      references: [tradingRules.id],
    }),
  }),
);

// Import batches
export const importBatchesRelations = relations(
  importBatches,
  ({ one, many }) => ({
    user: one(users, {
      fields: [importBatches.userId],
      references: [users.id],
    }),
    account: one(tradingAccounts, {
      fields: [importBatches.accountId],
      references: [tradingAccounts.id],
    }),
    rows: many(importBatchRows),
  }),
);

// Import rows
export const importBatchRowsRelations = relations(
  importBatchRows,
  ({ one }) => ({
    batch: one(importBatches, {
      fields: [importBatchRows.batchId],
      references: [importBatches.id],
    }),
  }),
);

// Reviews
export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
  account: one(tradingAccounts, {
    fields: [reviews.accountId],
    references: [tradingAccounts.id],
  }),
}));
