import React, { useMemo } from "react";
import { startOfMonth, endOfMonth, eachDayOfInterval, format } from "date-fns";
import { Note, getDateKey } from "@/lib/calendar-utils";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface MiniHeatMapProps {
  currentDate: Date;
  notes: Record<string, Note[]>;
  onDayClick: (date: Date) => void;
}

const HEAT_LEGEND = [0, 0.25, 0.5, 0.75, 1] as const;

const MiniHeatMap = React.memo(({ currentDate, notes, onDayClick }: MiniHeatMapProps) => {
  const { days, maxCount } = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    const allDays = eachDayOfInterval({ start, end });
    let max = 0;
    const mapped = allDays.map((d) => {
      const key = getDateKey(d);
      const count = notes[key]?.length || 0;
      if (count > max) max = count;
      return { date: d, count, key };
    });
    return { days: mapped, maxCount: max };
  }, [currentDate, notes]);

  if (maxCount === 0) return null;

  return (
    <div className="px-4 lg:px-6 pb-2">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">
        Note Activity
      </p>
      <div className="flex gap-[2px] flex-wrap">
        {days.map(({ date, count, key }) => {
          const intensity = count / maxCount;
          return (
            <Tooltip key={key}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onDayClick(date)}
                  className={cn(
                    "h-3 w-3 rounded-[2px] border border-border/50 transition-all hover:scale-125",
                    count === 0 && "bg-muted"
                  )}
                  style={count > 0 ? { backgroundColor: `hsl(205, 85%, ${65 - intensity * 30}%)` } : undefined}
                  aria-label={`${format(date, "MMM d")}: ${count} notes`}
                />
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                {format(date, "MMM d")}: {count} note{count !== 1 ? "s" : ""}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      <div className="flex items-center gap-1 mt-1">
        <span className="text-[9px] text-muted-foreground">Less</span>
        {HEAT_LEGEND.map((level) => (
          <span
            key={level}
            className="h-2 w-2 rounded-[1px]"
            style={{
              backgroundColor: level === 0 ? "hsl(var(--muted))" : `hsl(205, 85%, ${65 - level * 30}%)`,
            }}
          />
        ))}
        <span className="text-[9px] text-muted-foreground">More</span>
      </div>
    </div>
  );
});

MiniHeatMap.displayName = "MiniHeatMap";

export default MiniHeatMap;
