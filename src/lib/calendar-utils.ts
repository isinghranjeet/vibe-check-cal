import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth, isSameDay, isWithinInterval, isWeekend, addMonths, subMonths, differenceInDays } from "date-fns";

export interface CalendarDay {
  date: Date;
  dayOfMonth: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  isHoliday: boolean;
  isFestival: boolean;
  holidayName?: string;
  festivalEmoji?: string;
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

// Extended festivals & holidays
const HOLIDAYS: Readonly<Record<string, { name: string; emoji: string; festival?: boolean }>> = Object.freeze({
  "01-01": { name: "New Year's Day", emoji: "🎆", festival: true },
  "01-14": { name: "Makar Sankranti", emoji: "🪁", festival: true },
  "01-26": { name: "Republic Day", emoji: "🇮🇳", festival: true },
  "02-14": { name: "Valentine's Day", emoji: "💕", festival: true },
  "03-08": { name: "Int'l Women's Day", emoji: "👩", festival: false },
  "03-17": { name: "St. Patrick's Day", emoji: "☘️", festival: true },
  "03-25": { name: "Holi", emoji: "🎨", festival: true },
  "03-29": { name: "Good Friday", emoji: "✝️", festival: false },
  "03-31": { name: "Easter", emoji: "🐣", festival: true },
  "04-14": { name: "Baisakhi", emoji: "🌾", festival: true },
  "05-01": { name: "May Day", emoji: "✊", festival: false },
  "05-12": { name: "Mother's Day", emoji: "💐", festival: true },
  "06-15": { name: "Father's Day", emoji: "👔", festival: true },
  "06-21": { name: "Yoga Day", emoji: "🧘", festival: false },
  "07-04": { name: "Independence Day (US)", emoji: "🇺🇸", festival: true },
  "08-15": { name: "Independence Day (IN)", emoji: "🇮🇳", festival: true },
  "08-26": { name: "Janmashtami", emoji: "🦚", festival: true },
  "09-07": { name: "Ganesh Chaturthi", emoji: "🐘", festival: true },
  "10-02": { name: "Gandhi Jayanti", emoji: "🕊️", festival: true },
  "10-12": { name: "Dussehra", emoji: "🏹", festival: true },
  "10-31": { name: "Halloween", emoji: "🎃", festival: true },
  "11-01": { name: "Diwali", emoji: "🪔", festival: true },
  "11-11": { name: "Veterans Day", emoji: "🎖️", festival: false },
  "11-15": { name: "Guru Nanak Jayanti", emoji: "🙏", festival: true },
  "11-28": { name: "Thanksgiving", emoji: "🦃", festival: true },
  "12-25": { name: "Christmas", emoji: "🎄", festival: true },
  "12-31": { name: "New Year's Eve", emoji: "🎉", festival: true },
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
    const holiday = HOLIDAYS[mmdd];
    return {
      date: day,
      dayOfMonth: day.getDate(),
      dateKey,
      isCurrentMonth: isSameMonth(day, date),
      isToday: dateKey === todayKey,
      isWeekend: isWeekend(day),
      isHoliday: !!holiday,
      isFestival: !!holiday?.festival,
      holidayName: holiday?.name,
      festivalEmoji: holiday?.emoji,
    };
  });
}

export function getFestivalsForMonth(date: Date): Array<{ date: Date; name: string; emoji: string }> {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const festivals: Array<{ date: Date; name: string; emoji: string }> = [];
  
  const allDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  for (const day of allDays) {
    const mmdd = getMMDD(day);
    const holiday = HOLIDAYS[mmdd];
    if (holiday) {
      festivals.push({ date: day, name: holiday.name, emoji: holiday.emoji });
    }
  }
  return festivals;
}

export function getAllHolidays(year: number): Array<{ date: Date; name: string; emoji: string }> {
  const holidays: Array<{ date: Date; name: string; emoji: string }> = [];
  for (const [mmdd, holiday] of Object.entries(HOLIDAYS)) {
    const [m, d] = mmdd.split("-").map(Number);
    holidays.push({ date: new Date(year, m - 1, d), name: holiday.name, emoji: holiday.emoji });
  }
  holidays.sort((a, b) => a.date.getTime() - b.date.getTime());
  return holidays;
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

export { addMonths, subMonths, format, isSameDay, differenceInDays };
