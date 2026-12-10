import { pgEnum } from "drizzle-orm/pg-core";

export const accountTypeEnum = pgEnum("account_type", [
  "personal",
  "demo",
  "prop_firm",
]);

export const accountStatusEnum = pgEnum("account_status", [
  "active",
  "inactive",
  "archived",
]);

export const tradingStyleEnum = pgEnum("trading_style", [
  "scalping",
  "day_trading",
  "swing_trading",
  "hybrid",
]);

export const tradeDirectionEnum = pgEnum("trade_direction", ["long", "short"]);

export const tradeStatusEnum = pgEnum("trade_status", [
  "open",
  "closed",
  "cancelled",
]);

export const assetClassEnum = pgEnum("asset_class", [
  "forex",
  "indices",
  "crypto",
  "commodities",
  "stocks",
  "other",
]);

export const fillTypeEnum = pgEnum("fill_type", ["entry", "exit"]);

export const attachmentTypeEnum = pgEnum("attachment_type", [
  "before_trade",
  "after_trade",
  "other",
]);

export const sessionTypeEnum = pgEnum("session_type", [
  "asia",
  "sydney",
  "tokyo",
  "london",
  "new_york",
  "custom",
]);

export const emotionTypeEnum = pgEnum("emotion_type", [
  "calm",
  "confident",
  "fearful",
  "anxious",
  "frustrated",
  "excited",
  "neutral",
  "other",
]);

export const checkinTimingEnum = pgEnum("checkin_timing", [
  "before",
  "during",
  "after",
  "retrospective",
]);

export const ruleCheckResultEnum = pgEnum("rule_check_result", [
  "followed",
  "violated",
  "not_applicable",
]);

export const importStatusEnum = pgEnum("import_status", [
  "pending",
  "processing",
  "completed",
  "failed",
]);

export const importRowStatusEnum = pgEnum("import_row_status", [
  "pending",
  "valid",
  "invalid",
  "duplicate",
  "imported",
]);

export const reviewPeriodEnum = pgEnum("review_period", [
  "session",
  "daily",
  "weekly",
]);
