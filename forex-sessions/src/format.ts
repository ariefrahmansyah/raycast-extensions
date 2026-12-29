import type { SessionStatus } from "./sessions";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function formatWeekday(date: Date): string {
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

/** The user's timezone on that date, such as "GMT+7" or "EST". */
function formatTimeZone(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZoneName: "short" }).formatToParts(date);
  return parts.find((part) => part.type === "timeZoneName")!.value;
}

function formatRemaining(from: Date, to: Date): string {
  const total = Math.ceil((to.getTime() - from.getTime()) / MINUTE);
  const [days, hours, minutes] = [Math.floor(total / 1440), Math.floor(total / 60) % 24, total % 60];
  if (days) return `${days}d ${hours}h`;
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

/** For example "London closes at 00:00 GMT+7 (in 2h 53m)". Names the day when it is more than 24 hours away. */
export function formatStatus({ session, isOpen, nextChange }: SessionStatus, now: Date): string {
  const day = nextChange.getTime() - now.getTime() > DAY ? `${formatWeekday(nextChange)} ` : "";
  const time = `${day}${formatTime(nextChange)} ${formatTimeZone(nextChange)}`;
  return `${session.name} ${isOpen ? "closes" : "opens"} at ${time} (in ${formatRemaining(now, nextChange)})`;
}
