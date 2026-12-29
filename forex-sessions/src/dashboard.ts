import { formatStatus, formatTime, formatWeekday } from "./format";
import { drawGlobe } from "./globe";
import { getNextChange, getStatuses, isOpen, SESSIONS } from "./sessions";

const HOUR = 3_600_000;
const WIDTH = 680;
const HEIGHT = 308;
const GLOBE = { x: 89, y: 89, radius: 84 };
const SUMMARY = { left: 212, titleHeight: 34, gap: 12, lineHeight: 23 };
const TIMELINE = { left: 84, right: WIDTH - 8, top: 206, rowHeight: 28 };

type Appearance = "dark" | "light";

const COLORS = {
  dark: { ink: "#ffffff", muted: "#9aa0aa", track: "#ffffff" },
  light: { ink: "#16181d", muted: "#646a75", track: "#000000" },
};

function drawText(x: number, y: number, size: number, fill: string, content: string, attributes = ""): string {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${attributes}>${content}</text>`;
}

function drawSummary(now: Date, appearance: Appearance): string {
  const { ink, muted } = COLORS[appearance];
  const statuses = getStatuses(now);
  const open = statuses.filter((status) => status.isOpen).map((status) => status.session.name);
  const headline = open.length
    ? open.map((name, index) => (index < open.length - 1 ? `${name} +` : `${name} open`))
    : ["All closed"];

  // Center the block vertically on the globe.
  const { left, titleHeight, gap, lineHeight } = SUMMARY;
  const linesOffset = headline.length * titleHeight + gap;
  const top = GLOBE.y - (linesOffset + statuses.length * lineHeight) / 2;

  const title = headline.map((line, index) =>
    drawText(left, top + 27 + index * titleHeight, 32, ink, line, 'font-weight="700"'),
  );
  const lines = statuses.map((status, index) => {
    const y = top + linesOffset + 16 + index * lineHeight;
    return `<circle cx="${left + 7}" cy="${y - 5}" r="4.5" fill="${status.isOpen ? status.session.color : muted}"/>
      ${drawText(left + 21, y, 15, status.isOpen ? ink : muted, formatStatus(status, now))}`;
  });
  return title.join("") + lines.join("");
}

/** 24 hours around now. When nothing opens within that, as on weekends, 24 hours from the next opening instead. */
function drawTimeline(now: Date, appearance: Appearance): string {
  const { ink, muted, track } = COLORS[appearance];
  const { left, right, top, rowHeight } = TIMELINE;
  const next = getStatuses(now)[0];
  const isAhead = !next.isOpen && next.nextChange.getTime() - now.getTime() >= 18 * HOUR;
  const start = isAhead ? next.nextChange.getTime() - HOUR : now.getTime() - 6 * HOUR;
  const end = start + 24 * HOUR;
  const toX = (time: number) => left + ((time - start) / (end - start)) * (right - left);

  const rows = SESSIONS.map((session, index) => {
    const y = top + index * rowHeight;
    const openNow = isOpen(session, now);
    const drawBar = (from: number, to: number, fill: string, opacity: number) =>
      `<rect x="${toX(from)}" y="${y}" width="${toX(to) - toX(from)}" height="18" rx="5" fill="${fill}" fill-opacity="${opacity}"/>`;

    let bars = drawBar(start, end, track, 0.07);
    for (let from = start; from < end;) {
      const to = Math.min(getNextChange(session, new Date(from)).getTime(), end);
      if (isOpen(session, new Date(from))) bars += drawBar(from, to, session.color, openNow ? 1 : 0.55);
      from = to;
    }
    return drawText(0, y + 14, 14, openNow ? ink : muted, session.name) + bars;
  });

  const labelY = top + SESSIONS.length * rowHeight + 14;
  const markerX = toX(isAhead ? next.nextChange.getTime() : now.getTime());
  const markerLabel = isAhead ? `${formatWeekday(next.nextChange)} ${formatTime(next.nextChange)}` : formatTime(now);
  const marker = isAhead
    ? ""
    : `<rect x="${markerX - 1}" y="${top - 6}" width="2" height="${SESSIONS.length * rowHeight + 4}" fill="${ink}"/>`;

  const ticks: string[] = [];
  for (let time = Math.ceil(start / HOUR) * HOUR; time < end; time += HOUR) {
    const x = toX(time);
    const isCrowded = Math.abs(x - markerX) < (isAhead ? 56 : 38) || x < left + 16 || x > right - 16;
    if (new Date(time).getHours() % 3 === 0 && !isCrowded) {
      ticks.push(drawText(x, labelY, 12, muted, formatTime(new Date(time)), 'text-anchor="middle"'));
    }
  }

  return `${rows.join("")}${ticks.join("")}${marker}
    ${drawText(markerX, labelY, 13, ink, markerLabel, 'text-anchor="middle" font-weight="700"')}`;
}

export function drawDashboard(now: Date, appearance: Appearance): string {
  const statuses = getStatuses(now);
  const open = statuses.filter((status) => status.isOpen);
  const facing = (open.length ? open : statuses.slice(0, 1)).map((status) => status.session);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" font-family="Helvetica Neue, Segoe UI, Arial, sans-serif">
    ${drawGlobe(GLOBE.x, GLOBE.y, GLOBE.radius, now, facing)}
    ${drawSummary(now, appearance)}
    ${drawTimeline(now, appearance)}
  </svg>`;
}
