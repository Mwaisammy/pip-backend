import { and, asc, eq } from "drizzle-orm";

import db from "../../database/db.js";

import {
  trades,
  tradeFills,
  tradeSessions,
  tradingSessions,
  tradingAccounts,
} from "../schema/index.js";

import { getActiveSessions } from "./session-detection.js";

export interface AssignedTradeSession {
  sessionId: string;
  sessionType: string;
}

export async function assignTradeSessions(
  tradeId: string,
): Promise<AssignedTradeSession[]> {
  // Find the trade and confirm its account belongs to the same user.
  const [trade] = await db
    .select({
      id: trades.id,
      userId: trades.userId,
      accountId: trades.accountId,
    })
    .from(trades)
    .innerJoin(tradingAccounts, eq(trades.accountId, tradingAccounts.id))
    .where(
      and(eq(trades.id, tradeId), eq(trades.userId, tradingAccounts.userId)),
    )
    .limit(1);

  if (!trade) {
    throw new Error("Trade not found or account ownership is invalid.");
  }

  // Use the earliest entry fill as the session-detection timestamp.
  const [firstEntry] = await db
    .select({
      executedAt: tradeFills.executedAt,
    })
    .from(tradeFills)
    .where(
      and(eq(tradeFills.tradeId, tradeId), eq(tradeFills.fillType, "entry")),
    )
    .orderBy(asc(tradeFills.executedAt))
    .limit(1);

  if (!firstEntry) {
    return [];
  }

  const activeSessions = getActiveSessions(firstEntry.executedAt);

  const assignedSessions: AssignedTradeSession[] = [];

  for (const activeSession of activeSessions) {
    // Create the session if it does not already exist.
    const insertedSession = await db
      .insert(tradingSessions)
      .values({
        userId: trade.userId,
        accountId: trade.accountId,
        sessionType: activeSession.sessionType,
        startedAt: activeSession.startedAt,
        endedAt: activeSession.endedAt,
      })
      .onConflictDoNothing()
      .returning({
        id: tradingSessions.id,
      });

    let sessionId = insertedSession[0]?.id;

    // If another request already created it, retrieve that record.
    if (!sessionId) {
      const [existingSession] = await db
        .select({
          id: tradingSessions.id,
        })
        .from(tradingSessions)
        .where(
          and(
            eq(tradingSessions.accountId, trade.accountId),
            eq(tradingSessions.sessionType, activeSession.sessionType),
            eq(tradingSessions.startedAt, activeSession.startedAt),
          ),
        )
        .limit(1);

      if (!existingSession) {
        throw new Error(
          `Could not find or create ${activeSession.sessionType} session.`,
        );
      }

      sessionId = existingSession.id;
    }

    // Connect the trade to the session.
    await db
      .insert(tradeSessions)
      .values({
        tradeId: trade.id,
        sessionId,
      })
      .onConflictDoNothing();

    assignedSessions.push({
      sessionId,
      sessionType: activeSession.sessionType,
    });
  }

  return assignedSessions;
}
