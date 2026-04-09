import React, { useMemo, useState } from "react";
import { getFestivalsForMonth, getAllHolidays, format } from "@/lib/calendar-utils";
import { PartyPopper, ChevronDown, ChevronUp } from "lucide-react";

interface FestivalPanelProps {
  currentDate: Date;
  onFestivalClick?: (festivalName: string) => void;
}

const FestivalPanel = React.memo(({ currentDate, onFestivalClick }: FestivalPanelProps) => {
  const [showAll, setShowAll] = useState(false);
  const monthFestivals = useMemo(() => getFestivalsForMonth(currentDate), [currentDate]);
  const allHolidays = useMemo(() => getAllHolidays(currentDate.getFullYear()), [currentDate]);

  const displayList = showAll ? allHolidays : monthFestivals;

  return (
    <div className="px-4 lg:px-6 pb-4">
      <div className="rounded-lg bg-calendar-festival-light/50 border border-calendar-festival/20 p-3">
        <div className="flex items-center gap-2 mb-2">
          <PartyPopper className="h-4 w-4 text-calendar-festival" />
          <p className="text-xs font-semibold uppercase tracking-widest text-calendar-festival">
            {showAll ? "All Festivals & Holidays" : "This Month"} — click to celebrate!
          </p>
          <button
            onClick={() => setShowAll(v => !v)}
            className="ml-auto flex items-center gap-1 text-[10px] font-medium text-calendar-festival/80 hover:text-calendar-festival transition-colors"
          >
            {showAll ? "This month" : "Show all"}
            {showAll ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>
        {displayList.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">No festivals this month.</p>
        ) : (
          <div className="flex flex-wrap gap-2 max-h-[140px] overflow-y-auto">
            {displayList.map((f, i) => (
              <button
                key={`${f.name}-${i}`}
                onClick={() => onFestivalClick?.(f.name)}
                className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-sm animate-float-up border border-border/50 hover:scale-110 hover:shadow-md hover:border-calendar-festival/40 transition-all duration-200 cursor-pointer active:scale-95"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <span className="text-sm">{f.emoji}</span>
                <span>{f.name}</span>
                <span className="text-muted-foreground">· {format(f.date, showAll ? "MMM d" : "d")}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

FestivalPanel.displayName = "FestivalPanel";
export default FestivalPanel;
