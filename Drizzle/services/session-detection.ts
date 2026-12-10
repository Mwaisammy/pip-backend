import { DateTime } from "luxon";

import {
  SESSION_DEFINITIONS,
  type MarketSessionType,
} from "./session-definations";

export interface ActiveMarketSession {
  sessionType: MarketSessionType;
  timezone: string;
  startedAt: Date;
  endedAt: Date;
}

export function getActiveSessions(executionTime: Date): ActiveMarketSession[] {
  if (
    !(executionTime instanceof Date) ||
    Number.isNaN(executionTime.getTime())
  ) {
    throw new Error("A valid trade execution date is required.");
  }

  const activeSessions: ActiveMarketSession[] = [];

  for (const definition of SESSION_DEFINITIONS) {
    const localExecutionTime = DateTime.fromJSDate(executionTime, {
      zone: definition.timezone,
    });

    // Monday = 1, Friday = 5.
    // Weekends are excluded from the initial implementation.
    if (localExecutionTime.weekday > 5) {
      continue;
    }

    const sessionStart = localExecutionTime.set({
      hour: definition.startHour,
      minute: definition.startMinute,
      second: 0,
      millisecond: 0,
    });

    const sessionEnd = localExecutionTime.set({
      hour: definition.endHour,
      minute: definition.endMinute,
      second: 0,
      millisecond: 0,
    });

    if (
      localExecutionTime.toMillis() >= sessionStart.toMillis() &&
      localExecutionTime.toMillis() < sessionEnd.toMillis()
    ) {
      activeSessions.push({
        sessionType: definition.type,
        timezone: definition.timezone,
        startedAt: sessionStart.toUTC().toJSDate(),
        endedAt: sessionEnd.toUTC().toJSDate(),
      });
    }
  }

  return activeSessions;
}
