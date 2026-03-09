import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface CalendarAppProps {
  onClose: () => void;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const CalendarApp = ({ onClose }: CalendarAppProps) => {
  const [date, setDate] = useState(new Date());
  const today = new Date();

  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = Array(firstDay).fill(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(i);

  const isToday = (d: number) =>
    d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col">
      <div className="flex items-center justify-between p-3 border-b border-border bg-card">
        <h2 className="text-primary text-glow font-bold text-sm">Calendar</h2>
        <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
      </div>
      <div className="flex-1 p-4">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="icon" onClick={() => setDate(new Date(year, month - 1))}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h3 className="font-bold text-lg">{MONTHS[month]} {year}</h3>
          <Button variant="ghost" size="icon" onClick={() => setDate(new Date(year, month + 1))}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {DAYS.map((d) => (
            <div key={d} className="text-center text-xs text-muted-foreground font-medium py-2">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((d, i) => (
            <div
              key={i}
              className={`aspect-square flex items-center justify-center rounded-lg text-sm transition-colors ${
                d === null ? "" :
                isToday(d) ? "bg-primary text-primary-foreground font-bold glow-primary" :
                "hover:bg-muted/50 cursor-pointer"
              }`}
            >
              {d}
            </div>
          ))}
        </div>

        <Card className="mt-6 p-4 bg-muted/30 border-border">
          <p className="text-sm font-medium">Today</p>
          <p className="text-xs text-muted-foreground">
            {today.toLocaleDateString([], { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
          <p className="text-xs text-muted-foreground mt-1">No events scheduled</p>
        </Card>
      </div>
    </div>
  );
};

export default CalendarApp;
