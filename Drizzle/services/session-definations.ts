export type MarketSessionType = "sydney" | "tokyo" | "london" | "new_york";

export interface SessionDefinition {
  type: MarketSessionType;
  timezone: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
}

export const SESSION_DEFINITIONS: SessionDefinition[] = [
  {
    type: "sydney",
    timezone: "Australia/Sydney",
    startHour: 7,
    startMinute: 0,
    endHour: 16,
    endMinute: 0,
  },
  {
    type: "tokyo",
    timezone: "Asia/Tokyo",
    startHour: 9,
    startMinute: 0,
    endHour: 18,
    endMinute: 0,
  },
  {
    type: "london",
    timezone: "Europe/London",
    startHour: 8,
    startMinute: 0,
    endHour: 17,
    endMinute: 0,
  },
  {
    type: "new_york",
    timezone: "America/New_York",
    startHour: 8,
    startMinute: 0,
    endHour: 17,
    endMinute: 0,
  },
];
