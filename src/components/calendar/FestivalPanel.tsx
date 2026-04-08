import React, { useMemo } from "react";
import { getFestivalsForMonth, format } from "@/lib/calendar-utils";
import { PartyPopper } from "lucide-react";

interface FestivalPanelProps {
  currentDate: Date;
}

const FestivalPanel = React.memo(({ currentDate }: FestivalPanelProps) => {
  const festivals = useMemo(() => getFestivalsForMonth(currentDate), [currentDate]);

  if (festivals.length === 0) return null;

  return (
    <div className="px-4 lg:px-6 pb-4">
      <div className="rounded-lg bg-calendar-festival-light/50 border border-calendar-festival/20 p-3">
        <div className="flex items-center gap-2 mb-2">
          <PartyPopper className="h-4 w-4 text-calendar-festival" />
          <p className="text-xs font-semibold uppercase tracking-widest text-calendar-festival">
            Festivals & Holidays
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {festivals.map((f, i) => (
            <div
              key={i}
              className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-sm animate-float-up border border-border/50 hover:scale-105 transition-transform cursor-default"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <span className="text-sm">{f.emoji}</span>
              <span>{f.name}</span>
              <span className="text-muted-foreground">· {format(f.date, "d")}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

FestivalPanel.displayName = "FestivalPanel";
export default FestivalPanel;
