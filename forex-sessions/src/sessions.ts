export interface Session {
  name: string;
  timeZone: string;
  /** Opening and closing hour in the session's own timezone, so daylight saving time needs no special handling. */
  open: number;
  close: number;
  coordinates: [longitude: number, latitude: number];
  color: string;
}

export interface SessionStatus {
  session: Session;
  isOpen: boolean;
  /** When an open session closes, or a closed one opens. */
  nextChange: Date;
}

export const SESSIONS: Session[] = [
  { name: "Asia", timeZone: "Asia/Tokyo", open: 9, close: 18, coordinates: [139.7, 35.7], color: "#ff6b5e" },
  { name: "London", timeZone: "Europe/London", open: 8, close: 17, coordinates: [-0.1, 51.5], color: "#ffc531" },
  { name: "New York", timeZone: "America/New_York", open: 8, close: 17, coordinates: [-74, 40.7], color: "#b78cff" },
];

const formatters = new Map(
  SESSIONS.map(({ timeZone }) => [
    timeZone,
    new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", hour: "numeric", hourCycle: "h23" }),
  ]),
);

export function isOpen(session: Session, date: Date): boolean {
  const parts = formatters.get(session.timeZone)!.formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)!.value;
  const hour = Number(get("hour"));
  return !["Sat", "Sun"].includes(get("weekday")) && hour >= session.open && hour < session.close;
}

// Every UTC offset is a multiple of 15 minutes, so sessions only ever change on a quarter hour.
const STEP = 15 * 60_000;

export function getNextChange(session: Session, date: Date): Date {
  const current = isOpen(session, date);
  let time = Math.floor(date.getTime() / STEP) * STEP + STEP;
  while (isOpen(session, new Date(time)) === current) time += STEP;
  return new Date(time);
}

/** Open sessions first, then by whichever changes soonest. */
export function getStatuses(now: Date): SessionStatus[] {
  return SESSIONS.map((session) => ({
    session,
    isOpen: isOpen(session, now),
    nextChange: getNextChange(session, now),
  })).sort((a, b) => Number(b.isOpen) - Number(a.isOpen) || a.nextChange.getTime() - b.nextChange.getTime());
}
