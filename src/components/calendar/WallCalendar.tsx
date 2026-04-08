import { useState, useMemo, useCallback } from "react";
import {
  getCalendarDays,
  DateRange,
  Note,
  loadNotes,
  saveNotes,
  addMonths,
  subMonths,
  isSameDay,
  format,
} from "@/lib/calendar-utils";
import CalendarHero from "./CalendarHero";
import CalendarGrid from "./CalendarGrid";
import NotesPanel from "./NotesPanel";
import MiniHeatMap from "./MiniHeatMap";
import RangeStatsBar from "./RangeStatsBar";
import ErrorBoundary from "@/components/ErrorBoundary";
import ThoughtOfTheDay from "./ThoughtOfTheDay";
import { Keyboard } from "lucide-react";

const WallCalendar = () => {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [isSelectingEnd, setIsSelectingEnd] = useState(false);
  const [notes, setNotes] = useState<Record<string, Note[]>>(loadNotes);
  const [isFlipping, setIsFlipping] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);

  const days = useMemo(() => getCalendarDays(currentDate), [currentDate]);

  const noteDates = useMemo(() => {
    const set = new Set<string>();
    for (const key in notes) {
      if (notes[key].length > 0) set.add(key);
    }
    return set;
  }, [notes]);

  const noteCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const key in notes) {
      map[key] = notes[key].length;
    }
    return map;
  }, [notes]);

  const selectedDate = range.end || range.start;

  const navigateMonth = useCallback((dir: 1 | -1) => {
    setIsFlipping(true);
    setTimeout(() => {
      setCurrentDate((d) => (dir === 1 ? addMonths(d, 1) : subMonths(d, 1)));
      setIsFlipping(false);
    }, 300);
  }, []);

  const goToToday = useCallback(() => {
    setIsFlipping(true);
    setTimeout(() => {
      setCurrentDate(new Date());
      setIsFlipping(false);
    }, 300);
  }, []);

  const handleDayClick = useCallback((date: Date) => {
    setShowNotes(true);
    setIsSelectingEnd((prev) => {
      if (!prev) {
        setRange({ start: date, end: null });
        return true;
      } else {
        setRange((r) => ({ ...r, end: date }));
        return false;
      }
    });
  }, []);

  const handleDayHover = useCallback((date: Date) => {
    setIsSelectingEnd((selecting) => {
      if (selecting) {
        setRange((r) => r.start ? { ...r, end: date } : r);
      }
      return selecting;
    });
  }, []);

  const handleDragSelect = useCallback((start: Date, end: Date) => {
    setRange({ start, end });
    setIsSelectingEnd(false);
  }, []);

  const handleAddNote = useCallback((dateKey: string, text: string, color: string) => {
    setNotes((prev) => {
      const updated = {
        ...prev,
        [dateKey]: [
          ...(prev[dateKey] || []),
          { id: crypto.randomUUID(), date: dateKey, text, color, createdAt: Date.now() },
        ],
      };
      saveNotes(updated);
      return updated;
    });
  }, []);

  const handleDeleteNote = useCallback((dateKey: string, noteId: string) => {
    setNotes((prev) => {
      const updated = {
        ...prev,
        [dateKey]: (prev[dateKey] || []).filter((n) => n.id !== noteId),
      };
      saveNotes(updated);
      return updated;
    });
  }, []);

  const handleEditNote = useCallback((dateKey: string, noteId: string, newText: string) => {
    setNotes((prev) => {
      const updated = {
        ...prev,
        [dateKey]: (prev[dateKey] || []).map((n) =>
          n.id === noteId ? { ...n, text: newText } : n
        ),
      };
      saveNotes(updated);
      return updated;
    });
  }, []);

  const handleHeatMapClick = useCallback((date: Date) => {
    setRange({ start: date, end: date });
    setIsSelectingEnd(false);
  }, []);

  const handlePrev = useCallback(() => navigateMonth(-1), [navigateMonth]);
  const handleNext = useCallback(() => navigateMonth(1), [navigateMonth]);

  return (
    <ErrorBoundary>
      <div className="w-full max-w-6xl mx-auto p-4 lg:p-8">
        <div className="bg-calendar-paper rounded-xl calendar-shadow overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr]">
            <CalendarHero
              currentDate={currentDate}
              onPrev={handlePrev}
              onNext={handleNext}
              isFlipping={isFlipping}
              onToday={goToToday}
            />

            <div className="flex flex-col">
              <RangeStatsBar
                range={range}
                notes={notes}
                isSelectingEnd={isSelectingEnd}
              />

              <CalendarGrid
                days={days}
                range={range}
                onDayClick={handleDayClick}
                onDayHover={handleDayHover}
                onDragSelect={handleDragSelect}
                noteDates={noteDates}
                focusedIndex={focusedIndex}
                onFocusedIndexChange={setFocusedIndex}
                noteCountMap={noteCountMap}
              />

              <MiniHeatMap
                currentDate={currentDate}
                notes={notes}
                onDayClick={handleHeatMapClick}
              />
            </div>
          </div>

          {showNotes && (
            <div className="border-t border-border p-4 lg:p-6 animate-fade-in-up">
              <NotesPanel
                selectedDate={selectedDate}
                notes={notes}
                onAddNote={handleAddNote}
                onDeleteNote={handleDeleteNote}
                onEditNote={handleEditNote}
              />
            </div>
          )}
        </div>

        <ThoughtOfTheDay />

        <div className="flex flex-wrap items-center justify-center gap-4 mt-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-calendar-today" /> Today
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-calendar-accent" /> Selected
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded bg-calendar-range" /> Range
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-calendar-weekend" /> Holiday
          </span>
          <span className="hidden sm:flex items-center gap-1.5 border-l border-border pl-4">
            <Keyboard className="h-3 w-3" />
            Arrow keys + Enter to navigate
          </span>
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default WallCalendar;
