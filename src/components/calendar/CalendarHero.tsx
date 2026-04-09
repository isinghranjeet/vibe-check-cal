import React from "react";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MONTH_THEMES } from "@/lib/calendar-utils";
import heroImage from "@/assets/calendar-hero.jpg";
import { cn } from "@/lib/utils";
import WeatherEffect from "./WeatherEffect";
import FestivalAnimation from "./FestivalAnimation";

interface CalendarHeroProps {
  currentDate: Date;
  onPrev: () => void;
  onNext: () => void;
  isFlipping: boolean;
  onToday: () => void;
  selectedFestival: string | null;
  onCloseFestival: () => void;
}

const SPIRAL_DESKTOP = Array.from({ length: 12 });
const SPIRAL_MOBILE = Array.from({ length: 10 });

const CalendarHero = React.memo(({ currentDate, onPrev, onNext, isFlipping, onToday, selectedFestival, onCloseFestival }: CalendarHeroProps) => {
  const month = format(currentDate, "MMMM");
  const year = format(currentDate, "yyyy");
  const theme = MONTH_THEMES[currentDate.getMonth() as keyof typeof MONTH_THEMES];

  return (
    <div className="relative overflow-hidden rounded-t-lg lg:rounded-l-lg lg:rounded-tr-none">
      <div className={cn(
        "relative aspect-[4/3] lg:aspect-auto lg:h-full transition-transform duration-500",
        isFlipping && "animate-page-flip"
      )}>
        <img
          src={heroImage}
          alt={`${month} ${year}`}
          className="h-full w-full object-cover"
          width={1024}
          height={768}
          fetchPriority="high"
          decoding="async"
        />
        <div className={cn(
          "absolute inset-0 bg-gradient-to-t opacity-60 mix-blend-multiply transition-all duration-700",
          theme.gradient
        )} />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />

        <WeatherEffect month={currentDate.getMonth()} intensity="medium" zIndex={5} />

        {selectedFestival && (
          <FestivalAnimation festivalName={selectedFestival} onClose={onCloseFestival} />
        )}

        <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-8 z-[25]">
          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl" role="img" aria-label={`${month} season`}>{theme.emoji}</span>
                <p className="text-sm font-medium tracking-widest uppercase text-primary-foreground/80">{year}</p>
              </div>
              <h1 className="font-display text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-primary-foreground drop-shadow-lg">
                {month}
              </h1>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onPrev}
                className="rounded-full p-2.5 backdrop-blur-md bg-primary-foreground/15 hover:bg-primary-foreground/30 text-primary-foreground transition-all duration-200 hover:scale-110 active:scale-95"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={onNext}
                className="rounded-full p-2.5 backdrop-blur-md bg-primary-foreground/15 hover:bg-primary-foreground/30 text-primary-foreground transition-all duration-200 hover:scale-110 active:scale-95"
                aria-label="Next month"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={onToday}
          type="button"
          aria-label="Go to today"
          className="absolute top-4 left-4 rounded-full backdrop-blur-md bg-primary-foreground/20 px-3 py-1 text-xs font-medium text-primary-foreground hover:bg-primary-foreground/30 transition-all z-[25]"
        >
          Today
        </button>
      </div>

      <div className="hidden lg:flex absolute -right-3 top-0 bottom-0 flex-col justify-around py-8 z-[30]">
        {SPIRAL_DESKTOP.map((_, i) => (
          <div key={i} className="h-3 w-6 rounded-full bg-calendar-spine border border-border shadow-sm" />
        ))}
      </div>
      <div className="lg:hidden flex absolute -bottom-2 left-0 right-0 justify-around px-8 z-[30]">
        {SPIRAL_MOBILE.map((_, i) => (
          <div key={i} className="w-3 h-5 rounded-full bg-calendar-spine border border-border shadow-sm" />
        ))}
      </div>
    </div>
  );
});

CalendarHero.displayName = "CalendarHero";
export default CalendarHero;
