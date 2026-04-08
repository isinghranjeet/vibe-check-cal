import React, { useMemo } from "react";
import { DateRange, Note, format, getRangeDayCount, getNormalizedRange, getDateKey } from "@/lib/calendar-utils";
import { Calendar, Hash, FileText } from "lucide-react";

interface RangeStatsBarProps {
  range: DateRange;
  notes: Record<string, Note[]>;
  isSelectingEnd: boolean;
}

const RangeStatsBar = React.memo(({ range, notes, isSelectingEnd }: RangeStatsBarProps) => {
  const dayCount = getRangeDayCount(range);
  const hasRange = range.start && range.end && dayCount > 0;

  const { rangeLabel, notesInRange, weekends } = useMemo(() => {
    let label: string | null = null;
    let noteCount = 0;
    let weekendCount = 0;

    if (range.start) {
      const e = range.end;
      if (!e) {
        label = format(range.start, "MMM d, yyyy");
      } else {
        const normalized = getNormalizedRange(range);
        if (normalized) {
          const [a, b] = normalized;
          label = `${format(a, "MMM d")} – ${format(b, "MMM d, yyyy")}`;
          const current = new Date(a);
          while (current <= b) {
            const dow = current.getDay();
            if (dow === 0 || dow === 6) weekendCount++;
            const key = getDateKey(current);
            noteCount += notes[key]?.length || 0;
            current.setDate(current.getDate() + 1);
          }
        }
      }
    }

    return { rangeLabel: label, notesInRange: noteCount, weekends: weekendCount };
  }, [range, notes]);


  return (
    <div className="flex items-center justify-between px-4 lg:px-6 pt-4 lg:pt-6">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" />
          {isSelectingEnd ? "Click end date" : "Click start date"}
        </span>
      </div>

      <div className="flex items-center gap-2 flex-wrap justify-end">
        {rangeLabel && (
          <span className="flex items-center gap-1.5 rounded-full bg-calendar-accent-light px-3 py-1 text-xs font-medium text-calendar-accent">
            <Calendar className="h-3 w-3" />
            {rangeLabel}
          </span>
        )}
        {hasRange && (
          <>
            <span className="hidden sm:flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
              <Hash className="h-3 w-3" />
              {dayCount} day{dayCount !== 1 ? "s" : ""} · {weekends} weekend{weekends !== 1 ? "s" : ""}
            </span>
            {notesInRange > 0 && (
              <span className="hidden sm:flex items-center gap-1 rounded-full bg-calendar-note-bg px-2.5 py-1 text-xs font-medium text-foreground">
                <FileText className="h-3 w-3" />
                {notesInRange} note{notesInRange !== 1 ? "s" : ""}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
});

RangeStatsBar.displayName = "RangeStatsBar";

export default RangeStatsBar;
