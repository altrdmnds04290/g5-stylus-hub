import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { X, Play, Pause, RotateCcw } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ClockAppProps {
  onClose: () => void;
}

const ClockApp = ({ onClose }: ClockAppProps) => {
  const [now, setNow] = useState(new Date());
  const [stopwatch, setStopwatch] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [timer, setTimer] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerInit, setTimerInit] = useState(300);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (swRunning) {
      intervalRef.current = window.setInterval(() => setStopwatch((p) => p + 10), 10);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [swRunning]);

  useEffect(() => {
    let id: number;
    if (timerRunning && timer > 0) {
      id = window.setInterval(() => setTimer((p) => Math.max(0, p - 1)), 1000);
    }
    return () => clearInterval(id);
  }, [timerRunning, timer]);

  const fmt = (ms: number) => {
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const c = Math.floor((ms % 1000) / 10);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(c).padStart(2, "0")}`;
  };

  const fmtTimer = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col">
      <div className="flex items-center justify-between p-3 border-b border-border bg-card">
        <h2 className="text-primary text-glow font-bold text-sm">Clock</h2>
        <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
      </div>
      <Tabs defaultValue="clock" className="flex-1 flex flex-col">
        <TabsList className="mx-4 mt-2">
          <TabsTrigger value="clock" className="flex-1">Clock</TabsTrigger>
          <TabsTrigger value="stopwatch" className="flex-1">Stopwatch</TabsTrigger>
          <TabsTrigger value="timer" className="flex-1">Timer</TabsTrigger>
        </TabsList>

        <TabsContent value="clock" className="flex-1 flex flex-col items-center justify-center">
          <p className="text-6xl font-mono text-primary text-glow">
            {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </p>
          <p className="text-2xl font-mono text-muted-foreground mt-2">
            :{String(now.getSeconds()).padStart(2, "0")}
          </p>
          <p className="text-sm text-muted-foreground mt-4">
            {now.toLocaleDateString([], { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </TabsContent>

        <TabsContent value="stopwatch" className="flex-1 flex flex-col items-center justify-center gap-6">
          <p className="text-5xl font-mono text-primary text-glow">{fmt(stopwatch)}</p>
          <div className="flex gap-3">
            <Button size="lg" variant="outline" onClick={() => { setSwRunning(false); setStopwatch(0); }}>
              <RotateCcw className="w-5 h-5" />
            </Button>
            <Button size="lg" className="glow-primary w-20" onClick={() => setSwRunning(!swRunning)}>
              {swRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="timer" className="flex-1 flex flex-col items-center justify-center gap-6">
          <p className={`text-5xl font-mono ${timer === 0 ? "text-destructive animate-pulse" : "text-primary text-glow"}`}>
            {fmtTimer(timer)}
          </p>
          {!timerRunning && (
            <div className="flex gap-2">
              {[60, 180, 300, 600].map((s) => (
                <Button key={s} variant="outline" size="sm" onClick={() => { setTimer(s); setTimerInit(s); }}>
                  {s < 60 ? `${s}s` : `${s / 60}m`}
                </Button>
              ))}
            </div>
          )}
          <div className="flex gap-3">
            <Button size="lg" variant="outline" onClick={() => { setTimerRunning(false); setTimer(timerInit); }}>
              <RotateCcw className="w-5 h-5" />
            </Button>
            <Button size="lg" className="glow-primary w-20" onClick={() => timer > 0 && setTimerRunning(!timerRunning)}>
              {timerRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ClockApp;
