import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth, isSameDay, isWithinInterval, isWeekend, addMonths, subMonths, differenceInDays } from "date-fns";

// ─── Types ───────────────────────────────────────────────────────────
export interface CalendarDay {
  date: Date;
  dayOfMonth: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  isHoliday: boolean;
  holidayName?: string;
  dateKey: string;
}

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export interface Note {
  id: string;
  date: string;
  text: string;
  color: string;
  createdAt: number;
}

// ─── Constants ───────────────────────────────────────────────────────
const HOLIDAYS: Readonly<Record<string, string>> = Object.freeze({
  "01-01": "New Year's Day",
  "01-26": "Republic Day",
  "02-14": "Valentine's Day",
  "03-17": "St. Patrick's Day",
  "05-01": "May Day",
  "07-04": "Independence Day",
  "08-15": "Independence Day (IN)",
  "10-31": "Halloween",
  "11-11": "Veterans Day",
  "12-25": "Christmas Day",
  "12-31": "New Year's Eve",
});

export const NOTE_COLORS: readonly string[] = [
  "hsl(205, 85%, 45%)",
  "hsl(150, 60%, 45%)",
  "hsl(0, 72%, 55%)",
  "hsl(280, 60%, 55%)",
  "hsl(35, 90%, 55%)",
];

export const MONTH_THEMES = Object.freeze({
  0:  { gradient: "from-blue-900 to-slate-700", emoji: "❄️" },
  1:  { gradient: "from-pink-600 to-rose-400", emoji: "💕" },
  2:  { gradient: "from-green-600 to-emerald-400", emoji: "🌱" },
  3:  { gradient: "from-yellow-400 to-green-400", emoji: "🌸" },
  4:  { gradient: "from-green-500 to-teal-400", emoji: "🌿" },
  5:  { gradient: "from-orange-400 to-yellow-300", emoji: "☀️" },
  6:  { gradient: "from-blue-500 to-cyan-300", emoji: "🏖️" },
  7:  { gradient: "from-amber-500 to-orange-400", emoji: "🌅" },
  8:  { gradient: "from-orange-600 to-amber-400", emoji: "🍂" },
  9:  { gradient: "from-orange-700 to-red-500", emoji: "🎃" },
  10: { gradient: "from-gray-600 to-slate-500", emoji: "🍁" },
  11: { gradient: "from-red-600 to-green-600", emoji: "🎄" },
} as const);

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

// ─── Helpers ─────────────────────────────────────────────────────────
export function getDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getMMDD(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${m}-${d}`;
}

// ─── Core logic ──────────────────────────────────────────────────────
export function getCalendarDays(date: Date): CalendarDay[] {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const today = new Date();
  const todayKey = getDateKey(today);

  return eachDayOfInterval({ start: calStart, end: calEnd }).map((day) => {
    const mmdd = getMMDD(day);
    const dateKey = getDateKey(day);
    return {
      date: day,
      dayOfMonth: day.getDate(),
      dateKey,
      isCurrentMonth: isSameMonth(day, date),
      isToday: dateKey === todayKey,
      isWeekend: isWeekend(day),
      isHoliday: mmdd in HOLIDAYS,
      holidayName: HOLIDAYS[mmdd],
    };
  });
}

export function getNormalizedRange(range: DateRange): [Date, Date] | null {
  if (!range.start || !range.end) return null;
  return range.start <= range.end ? [range.start, range.end] : [range.end, range.start];
}

export function isInRange(day: Date, range: DateRange): boolean {
  const normalized = getNormalizedRange(range);
  if (!normalized) return false;
  return isWithinInterval(day, { start: normalized[0], end: normalized[1] });
}

export function isRangeStart(day: Date, range: DateRange): boolean {
  const normalized = getNormalizedRange(range);
  if (!normalized) return range.start ? isSameDay(day, range.start) : false;
  return isSameDay(day, normalized[0]);
}

export function isRangeEnd(day: Date, range: DateRange): boolean {
  const normalized = getNormalizedRange(range);
  if (!normalized) return false;
  return isSameDay(day, normalized[1]);
}

export function getRangeDayCount(range: DateRange): number {
  const normalized = getNormalizedRange(range);
  if (!normalized) return 0;
  return differenceInDays(normalized[1], normalized[0]) + 1;
}

// ─── Notes persistence (debounced) ───────────────────────────────────
let saveTimer: ReturnType<typeof setTimeout> | null = null;

export function loadNotes(): Record<string, Note[]> {
  try {
    const raw = localStorage.getItem("calendar-notes");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveNotes(notes: Record<string, Note[]>) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    localStorage.setItem("calendar-notes", JSON.stringify(notes));
  }, 300);
}

// ─── ICS export ──────────────────────────────────────────────────────
export function exportToICS(range: DateRange, notes: Record<string, Note[]>): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//WallCalendar//EN",
    "CALSCALE:GREGORIAN",
  ];

  const normalized = getNormalizedRange(range);
  if (normalized) {
    const [s, e] = normalized;
    const startStr = format(s, "yyyyMMdd");
    const endStr = format(e, "yyyyMMdd");
    const rangeNotes: string[] = [];
    const current = new Date(s);
    while (current <= e) {
      const key = getDateKey(current);
      notes[key]?.forEach((n) => rangeNotes.push(`[${format(current, "MMM d")}] ${n.text}`));
      current.setDate(current.getDate() + 1);
    }
    lines.push(
      "BEGIN:VEVENT",
      `DTSTART;VALUE=DATE:${startStr}`,
      `DTEND;VALUE=DATE:${endStr}`,
      `SUMMARY:Calendar Range (${format(s, "MMM d")} - ${format(e, "MMM d")})`,
      `DESCRIPTION:${rangeNotes.join("\\n") || "No notes"}`,
      `UID:${crypto.randomUUID()}@wallcalendar`,
      `DTSTAMP:${format(new Date(), "yyyyMMdd'T'HHmmss'Z'")}`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadICS(content: string) {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "calendar-export.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export { addMonths, subMonths, format, isSameDay, differenceInDays };
