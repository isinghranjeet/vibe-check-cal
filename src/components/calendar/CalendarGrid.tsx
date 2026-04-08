import React, { useCallback, useRef, useState } from "react";
import { CalendarDay, DateRange, isInRange, isRangeStart, isRangeEnd, isSameDay, WEEKDAYS } from "@/lib/calendar-utils";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface CalendarGridProps {
  days: CalendarDay[];
  range: DateRange;
  onDayClick: (date: Date) => void;
  onDayHover: (date: Date) => void;
  onDragSelect: (start: Date, end: Date) => void;
  noteDates: Set<string>;
  focusedIndex: number;
  onFocusedIndexChange: (idx: number) => void;
  noteCountMap: Record<string, number>;
}

const HEAT_LEVELS = [0, 0.15, 0.3, 0.45, 0.6] as const;
const getHeatIntensity = (count: number): number => {
  if (count <= 0) return 0;
  return HEAT_LEVELS[Math.min(count, 4)];
};

interface DayCellProps {
  day: CalendarDay;
  idx: number;
  inRange: boolean;
  isStart: boolean;
  isEnd: boolean;
  isSingleSelect: boolean;
  hasNote: boolean;
  heatIntensity: number;
  isFocused: boolean;
  onPointerDown: () => void;
  onPointerEnter: () => void;
  onClick: () => void;
}

const DayCell = React.memo(React.forwardRef<HTMLButtonElement, DayCellProps>(({
  day, inRange, isStart, isEnd, isSingleSelect, hasNote,
  heatIntensity, isFocused, onPointerDown, onPointerEnter, onClick,
}, ref) => {
  const cell = (
    <button
      ref={ref}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerEnter={onPointerEnter}
      disabled={!day.isCurrentMonth}
      role="gridcell"
      aria-label={`${day.dayOfMonth}${day.holidayName ? ` - ${day.holidayName}` : ""}`}
      aria-selected={isStart || isEnd || inRange}
      className={cn(
        "relative aspect-square flex flex-col items-center justify-center rounded-lg text-sm font-medium transition-all duration-150 outline-none",
        "hover:scale-105 hover:z-10",
        !day.isCurrentMonth && "opacity-25 cursor-default hover:scale-100",
        day.isCurrentMonth && "cursor-pointer",
        day.isWeekend && day.isCurrentMonth && "text-calendar-weekend",
        day.isToday && "ring-2 ring-calendar-today ring-offset-1 ring-offset-calendar-paper",
        inRange && !isStart && !isEnd && "bg-calendar-range rounded-none",
        isStart && "bg-calendar-accent text-primary-foreground rounded-r-none",
        isEnd && "bg-calendar-accent text-primary-foreground rounded-l-none",
        isStart && isEnd && "rounded-lg",
        isSingleSelect && "bg-calendar-accent text-primary-foreground animate-pulse-soft rounded-lg",
        isFocused && "ring-2 ring-ring ring-offset-1",
      )}
    >
      <span className="relative z-10">{day.dayOfMonth}</span>
      {heatIntensity > 0 && !inRange && !isStart && !isEnd && !isSingleSelect && (
        <span className="absolute inset-1 rounded-md bg-calendar-accent transition-opacity" style={{ opacity: heatIntensity }} />
      )}
      {hasNote && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-calendar-accent z-10" />}
      {day.isHoliday && day.isCurrentMonth && (
        <span className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-calendar-weekend z-10" />
      )}
    </button>
  );

  if (day.isHoliday && day.isCurrentMonth) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{cell}</TooltipTrigger>
        <TooltipContent side="top" className="text-xs">{day.holidayName}</TooltipContent>
      </Tooltip>
    );
  }

  return cell;
}));

DayCell.displayName = "DayCell";

const CalendarGrid = React.memo(({
  days, range, onDayClick, onDayHover, onDragSelect,
  noteDates, focusedIndex, onFocusedIndexChange, noteCountMap,
}: CalendarGridProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef<Date | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = useCallback((date: Date, isCurrentMonth: boolean) => {
    if (!isCurrentMonth) return;
    setIsDragging(true);
    dragStart.current = date;
  }, []);

  const handlePointerEnter = useCallback((date: Date) => {
    if (isDragging && dragStart.current) {
      onDragSelect(dragStart.current, date);
    }
  }, [isDragging, onDragSelect]);

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
    dragStart.current = null;
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    let newIndex = focusedIndex;
    switch (e.key) {
      case "ArrowRight": newIndex = Math.min(focusedIndex + 1, days.length - 1); break;
      case "ArrowLeft": newIndex = Math.max(focusedIndex - 1, 0); break;
      case "ArrowDown": newIndex = Math.min(focusedIndex + 7, days.length - 1); break;
      case "ArrowUp": newIndex = Math.max(focusedIndex - 7, 0); break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (days[focusedIndex]?.isCurrentMonth) onDayClick(days[focusedIndex].date);
        return;
      default: return;
    }
    e.preventDefault();
    onFocusedIndexChange(newIndex);
  }, [focusedIndex, days, onDayClick, onFocusedIndexChange]);

  return (
    <div
      className="p-4 lg:p-6 select-none"
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      ref={gridRef}
      role="grid"
      aria-label="Calendar grid"
    >
      <div className="grid grid-cols-7 mb-2" role="row">
        {WEEKDAYS.map((day, i) => (
          <div
            key={day}
            role="columnheader"
            className={cn(
              "text-center text-xs font-semibold uppercase tracking-wider py-2",
              i >= 5 ? "text-calendar-weekend" : "text-muted-foreground"
            )}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-px">
        {days.map((day, idx) => {
          const inRange = isInRange(day.date, range);
          const isStart = isRangeStart(day.date, range);
          const isEnd = isRangeEnd(day.date, range);
          const isSingleSelect = !!(range.start && !range.end && isSameDay(day.date, range.start));
          const hasNote = noteDates.has(day.dateKey);
          const heatIntensity = getHeatIntensity(noteCountMap[day.dateKey] || 0);

          return (
            <DayCell
              key={day.dateKey}
              day={day}
              idx={idx}
              inRange={inRange}
              isStart={isStart}
              isEnd={isEnd}
              isSingleSelect={isSingleSelect}
              hasNote={hasNote}
              heatIntensity={heatIntensity}
              isFocused={idx === focusedIndex}
              onPointerDown={() => handlePointerDown(day.date, day.isCurrentMonth)}
              onPointerEnter={() => {
                handlePointerEnter(day.date);
                onDayHover(day.date);
              }}
              onClick={() => day.isCurrentMonth && onDayClick(day.date)}
            />
          );
        })}
      </div>
    </div>
  );
});

CalendarGrid.displayName = "CalendarGrid";

export default CalendarGrid;
