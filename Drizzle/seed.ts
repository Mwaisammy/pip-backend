import "dotenv/config";

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { inArray, or } from "drizzle-orm";

import * as schema from "../Drizzle/schema/index.js";

import {
  users,
  tradingPreferences,
  tradingAccounts,
  strategies,
  tradingRules,
  tradingSessions,
  trades,
  tradeSessions,
  tradeFills,
  tradeAttachments,
  psychologyRecords,
  tradeRuleChecks,
  importBatches,
  importBatchRows,
  reviews,
} from "../Drizzle/schema/index.js";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing. Add it to backend/.env.");
}

// This script deliberately refuses to run unless explicitly enabled.
if (process.env.NODE_ENV === "production") {
  throw new Error("Refusing to seed while NODE_ENV=production.");
}

if (process.env.SEED_DEMO_DATA !== "true") {
  throw new Error(
    'Seeding is disabled. Set SEED_DEMO_DATA="true" in your local environment to continue.',
  );
}

const sql = neon(databaseUrl);
const db = drizzle(sql, { schema });

const SEED_USERS = [
  {
    authUserId: "seed_tradeledger_demo_001",
    email: "alex.trader@example.test",
    fullName: "Alex Morgan",
    timezone: "Africa/Nairobi",
    baseCurrency: "USD",
    style: "day_trading" as const,
    markets: ["forex", "commodities", "indices"],
  },
  {
    authUserId: "seed_tradeledger_demo_002",
    email: "jordan.trader@example.test",
    fullName: "Jordan Lee",
    timezone: "Africa/Nairobi",
    baseCurrency: "USD",
    style: "swing_trading" as const,
    markets: ["forex", "crypto"],
  },
] as const;

const now = new Date();

const daysAgo = (days: number, hour = 9) => {
  const date = new Date(now);
  date.setUTCDate(date.getUTCDate() - days);
  date.setUTCHours(hour, 0, 0, 0);
  return date;
};

async function seed() {
  console.log("Starting TradeLedger demo seed...");

  // Safe reruns: clean only rows belonging to the two reserved demo identities.
  // Delete in dependency order because some relationships intentionally use RESTRICT.
  const seedAuthIds = SEED_USERS.map((user) => user.authUserId);

  const existingUsers = await db
    .select({ id: users.id })
    .from(users)
    .where(inArray(users.authUserId, seedAuthIds));

  const existingUserIds = existingUsers.map((row) => row.id);

  if (existingUserIds.length > 0) {
    const existingTradeRows = await db
      .select({ id: trades.id })
      .from(trades)
      .where(inArray(trades.userId, existingUserIds));

    const existingTradeIds = existingTradeRows.map((row) => row.id);

    const existingRuleRows = await db
      .select({ id: tradingRules.id })
      .from(tradingRules)
      .where(inArray(tradingRules.userId, existingUserIds));

    const existingRuleIds = existingRuleRows.map((row) => row.id);

    if (existingTradeIds.length > 0 || existingRuleIds.length > 0) {
      const conditions = [];

      if (existingTradeIds.length > 0) {
        conditions.push(inArray(tradeRuleChecks.tradeId, existingTradeIds));
      }

      if (existingRuleIds.length > 0) {
        conditions.push(inArray(tradeRuleChecks.ruleId, existingRuleIds));
      }

      await db.delete(tradeRuleChecks).where(or(...conditions));
    }

    await db
      .delete(importBatches)
      .where(inArray(importBatches.userId, existingUserIds));

    await db.delete(reviews).where(inArray(reviews.userId, existingUserIds));

    if (existingTradeIds.length > 0) {
      await db.delete(trades).where(inArray(trades.id, existingTradeIds));
    }

    await db
      .delete(psychologyRecords)
      .where(inArray(psychologyRecords.userId, existingUserIds));

    await db
      .delete(tradingSessions)
      .where(inArray(tradingSessions.userId, existingUserIds));

    await db
      .delete(tradingRules)
      .where(inArray(tradingRules.userId, existingUserIds));

    await db
      .delete(strategies)
      .where(inArray(strategies.userId, existingUserIds));

    await db
      .delete(tradingAccounts)
      .where(inArray(tradingAccounts.userId, existingUserIds));

    await db
      .delete(tradingPreferences)
      .where(inArray(tradingPreferences.userId, existingUserIds));

    await db.delete(users).where(inArray(users.id, existingUserIds));
  }

  for (const [userIndex, fixture] of SEED_USERS.entries()) {
    const [user] = await db
      .insert(users)
      .values({
        authUserId: fixture.authUserId,
        email: fixture.email,
        fullName: fixture.fullName,
        timezone: fixture.timezone,
        baseCurrency: fixture.baseCurrency,
      })
      .returning({ id: users.id });

    if (!user) {
      throw new Error(`Could not create demo user ${fixture.email}`);
    }

    await db.insert(tradingPreferences).values({
      userId: user.id,
      primaryTradingStyle: fixture.style,
      tradingFrequency:
        userIndex === 0 ? "4-5 days per week" : "2-3 days per week",
      preferredMarkets: [...fixture.markets],
      reviewFrequency: "weekly",
    });

    const [personalAccount, propAccount] = await db
      .insert(tradingAccounts)
      .values([
        {
          userId: user.id,
          name: "Personal Trading",
          accountType: "personal",
          broker: userIndex === 0 ? "Demo Broker" : "Example Markets",
          accountNumber: `DEMO-P-${userIndex + 1}`,
          currency: "USD",
          initialBalance: "10000.00000000",
          status: "active",
        },
        {
          userId: user.id,
          name: "Prop Evaluation",
          accountType: "prop_firm",
          broker: "Example Prop Firm",
          accountNumber: `DEMO-FT-${userIndex + 1}`,
          currency: "USD",
          initialBalance: "50000.00000000",
          status: "active",
        },
      ])
      .returning({ id: tradingAccounts.id });

    if (!personalAccount || !propAccount) {
      throw new Error(`Could not create accounts for ${fixture.email}`);
    }

    const [trendStrategy, breakoutStrategy] = await db
      .insert(strategies)
      .values([
        {
          userId: user.id,
          name: "Trend Continuation",
          description: "Trading in the direction of a confirmed market trend.",
          market: "Forex",
          timeframe: "15m",
          isActive: true,
        },
        {
          userId: user.id,
          name: "Range Breakout",
          description: "Trading a confirmed break from a defined range.",
          market: "Multi-market",
          timeframe: "5m",
          isActive: true,
        },
      ])
      .returning({ id: strategies.id });

    if (!trendStrategy || !breakoutStrategy) {
      throw new Error(`Could not create strategies for ${fixture.email}`);
    }

    const createdRules = await db
      .insert(tradingRules)
      .values([
        {
          userId: user.id,
          name: "Risk must be planned",
          description: "Define stop loss and planned risk before entry.",
          category: "risk_management",
          isActive: true,
        },
        {
          userId: user.id,
          name: "Wait for confirmation",
          description: "Do not enter before the setup is confirmed.",
          category: "execution",
          isActive: true,
        },
        {
          userId: user.id,
          name: "No revenge trading",
          description: "Do not take a trade solely to recover a loss.",
          category: "psychology",
          isActive: true,
        },
      ])
      .returning({ id: tradingRules.id });

    // Create demo sessions across all four markets.
    const sessionTypes = ["sydney", "tokyo", "london", "new_york"] as const;

    const sessionRows = await db
      .insert(tradingSessions)
      .values(
        sessionTypes.map((sessionType, index) => ({
          userId: user.id,
          accountId: index % 2 === 0 ? personalAccount.id : propAccount.id,
          sessionType,
          startedAt: daysAgo(8 - index * 2, 8 + index),
          endedAt: daysAgo(8 - index * 2, 11 + index),
          notes: `${sessionType.replace("_", " ")} demo trading session.`,
        })),
      )
      .returning({
        id: tradingSessions.id,
        accountId: tradingSessions.accountId,
        sessionType: tradingSessions.sessionType,
      });

    const symbols = [
      { symbol: "EURUSD", assetClass: "forex" as const },
      { symbol: "XAUUSD", assetClass: "commodities" as const },
      { symbol: "NAS100", assetClass: "indices" as const },
      { symbol: "BTCUSD", assetClass: "crypto" as const },
    ];

    for (let tradeIndex = 0; tradeIndex < 8; tradeIndex++) {
      const session = sessionRows[tradeIndex % sessionRows.length];

      if (!session) {
        throw new Error("Could not find a demo trading session.");
      }

      const market = symbols[tradeIndex % symbols.length];

      const openedAt = daysAgo(12 - tradeIndex, 9 + (tradeIndex % 5));
      const closedAt = new Date(openedAt.getTime() + 35 * 60 * 1000);

      const isLong = tradeIndex % 2 === 0;
      const isWinner = tradeIndex % 3 !== 0;

      const entryPrice = (
        market.symbol === "EURUSD"
          ? 1.08 + tradeIndex * 0.001
          : market.symbol === "XAUUSD"
            ? 2300 + tradeIndex * 4
            : market.symbol === "NAS100"
              ? 18000 + tradeIndex * 35
              : 60000 + tradeIndex * 500
      ).toFixed(8);

      const priceMove =
        market.symbol === "EURUSD"
          ? 0.0012
          : market.symbol === "XAUUSD"
            ? 8
            : market.symbol === "NAS100"
              ? 45
              : 650;

      const signedMove = (isWinner ? 1 : -1) * (isLong ? 1 : -1) * priceMove;

      const exitPrice = (Number(entryPrice) + signedMove).toFixed(8);

      const [trade] = await db
        .insert(trades)
        .values({
          userId: user.id,
          accountId: session.accountId,
          strategyId:
            tradeIndex % 2 === 0 ? trendStrategy.id : breakoutStrategy.id,
          symbol: market.symbol,
          assetClass: market.assetClass,
          direction: isLong ? "long" : "short",
          status: "closed",
          timeframe: tradeIndex % 2 === 0 ? "15m" : "5m",
          openedAt,
          closedAt,
          plannedRiskAmount: "100.00000000",
          plannedRiskPercentage: "1.0000",
          notes: isWinner
            ? "Demo winner. Review the setup and execution quality."
            : "Demo losing trade. Review the decision and risk discipline.",
        })
        .returning({ id: trades.id });

      if (!trade) {
        throw new Error("Could not create demo trade.");
      }

      // Link the trade to its market session.
      await db.insert(tradeSessions).values({
        tradeId: trade.id,
        sessionId: session.id,
      });

      await db.insert(tradeFills).values([
        {
          tradeId: trade.id,
          fillType: "entry",
          quantity: "1.00000000",
          price: entryPrice,
          commission: "2.50000000",
          swap: "0",
          executedAt: openedAt,
        },
        {
          tradeId: trade.id,
          fillType: "exit",
          quantity: "1.00000000",
          price: exitPrice,
          commission: "2.50000000",
          swap: "0",
          executedAt: closedAt,
        },
      ]);

      await db.insert(tradeAttachments).values([
        {
          tradeId: trade.id,
          attachmentType: "before_trade",
          storageKey: `demo/${fixture.authUserId}/trades/${trade.id}/before.png`,
          caption: "Demo chart screenshot before entry (placeholder only).",
        },
        {
          tradeId: trade.id,
          attachmentType: "after_trade",
          storageKey: `demo/${fixture.authUserId}/trades/${trade.id}/after.png`,
          caption: "Demo chart screenshot after exit (placeholder only).",
        },
      ]);

      // Psychology records retain their direct session relationship.
      await db.insert(psychologyRecords).values([
        {
          userId: user.id,
          sessionId: session.id,
          tradeId: trade.id,
          timing: "before",
          emotion: tradeIndex % 3 === 0 ? "anxious" : "confident",
          intensity: tradeIndex % 3 === 0 ? 3 : 4,
          confidenceLevel: tradeIndex % 3 === 0 ? 2 : 4,
          notes: "Demo pre-trade emotional check-in.",
          recordedAt: openedAt,
        },
        {
          userId: user.id,
          sessionId: session.id,
          tradeId: trade.id,
          timing: "after",
          emotion: isWinner ? "calm" : "frustrated",
          intensity: isWinner ? 2 : 4,
          confidenceLevel: isWinner ? 4 : 2,
          notes: "Demo post-trade reflection.",
          recordedAt: closedAt,
        },
      ]);

      await db.insert(tradeRuleChecks).values(
        createdRules.map((rule, ruleIndex) => ({
          tradeId: trade.id,
          ruleId: rule.id,
          result:
            ruleIndex === 2 && !isWinner
              ? ("violated" as const)
              : ("followed" as const),
          notes:
            ruleIndex === 2 && !isWinner
              ? "Demo record: rule was not followed."
              : "Demo record: rule was followed.",
        })),
      );
    }

    const [batch] = await db
      .insert(importBatches)
      .values({
        userId: user.id,
        accountId: personalAccount.id,
        fileName: "sample-trades.csv",
        sourcePlatform: "Manual demo import",
        status: "completed",
        totalRows: 2,
        successfulRows: 2,
        failedRows: 0,
        completedAt: now,
      })
      .returning({ id: importBatches.id });

    if (!batch) {
      throw new Error("Could not create demo import batch.");
    }

    await db.insert(importBatchRows).values([
      {
        batchId: batch.id,
        rowNumber: 1,
        rawData: {
          symbol: "EURUSD",
          side: "buy",
          quantity: "1",
          price: "1.0850",
        },
        parsedData: {
          symbol: "EURUSD",
          direction: "long",
          quantity: "1",
          price: "1.0850",
        },
        status: "imported",
      },
      {
        batchId: batch.id,
        rowNumber: 2,
        rawData: {
          symbol: "XAUUSD",
          side: "sell",
          quantity: "1",
          price: "2320.00",
        },
        parsedData: {
          symbol: "XAUUSD",
          direction: "short",
          quantity: "1",
          price: "2320.00",
        },
        status: "imported",
      },
    ]);

    await db.insert(reviews).values([
      {
        userId: user.id,
        accountId: personalAccount.id,
        periodType: "weekly",
        periodStart: daysAgo(7, 0),
        periodEnd: now,
        summary:
          "Demo weekly review: assess risk discipline, emotional patterns and execution.",
        metrics: {
          demo: true,
          tradesReviewed: 8,
          note: "Illustrative metrics only; calculate production metrics from actual fills.",
        },
      },
      {
        userId: user.id,
        accountId: null,
        periodType: "daily",
        periodStart: daysAgo(1, 0),
        periodEnd: daysAgo(1, 23),
        summary:
          "Demo daily review: reflect on preparation and decision quality.",
        metrics: {
          demo: true,
          focus: "process_quality",
        },
      },
    ]);

    console.log(`Seeded ${fixture.email}`);
  }

  console.log("TradeLedger demo seed completed successfully.");
}

seed().catch((error: unknown) => {
  console.error("TradeLedger seed failed:", error);
  process.exitCode = 1;
});
