import { useState } from "react";
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronUp, 
  ChevronDown,
  Sparkles,
  Share2,
  Grid3X3,
  Trash2,
  Terminal
} from "lucide-react";
import LeftDrawer from "./drawers/LeftDrawer";
import RightDrawer from "./drawers/RightDrawer";
import TopDrawer from "./drawers/TopDrawer";
import BottomDrawer from "./drawers/BottomDrawer";

// App imports
import CalculatorApp from "./apps/Calculator";
import TerminalApp from "./apps/TerminalApp";
import ClockApp from "./apps/ClockApp";
import NotesApp from "./apps/NotesApp";
import BrowserApp from "./apps/BrowserApp";
import SettingsApp from "./apps/SettingsApp";
import CalendarApp from "./apps/CalendarApp";
import CameraApp from "./apps/CameraApp";

export type AppId = "terminal" | "settings" | "camera" | "calculator" | "calendar" | "clock" | "browser" | "notes" | "maps" | null;

const MainHub = () => {
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [topOpen, setTopOpen] = useState(false);
  const [bottomOpen, setBottomOpen] = useState(false);
  const [activeApp, setActiveApp] = useState<AppId>(null);

  const launchApp = (id: AppId) => {
    setTopOpen(false);
    setBottomOpen(false);
    setTimeout(() => setActiveApp(id), 150);
  };

  const closeApp = () => setActiveApp(null);

  // Render active app overlay
  if (activeApp) {
    const appMap: Record<string, React.ReactNode> = {
      calculator: <CalculatorApp onClose={closeApp} />,
      terminal: <TerminalApp onClose={closeApp} />,
      clock: <ClockApp onClose={closeApp} />,
      notes: <NotesApp onClose={closeApp} />,
      browser: <BrowserApp onClose={closeApp} />,
      settings: <SettingsApp onClose={closeApp} />,
      calendar: <CalendarApp onClose={closeApp} />,
      camera: <CameraApp onClose={closeApp} />,
      maps: <BrowserApp onClose={closeApp} />,
    };
    return appMap[activeApp] || null;
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-background via-background to-muted overflow-hidden">
      {/* Center Logo/Status */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-4 rounded-3xl bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-primary">
            <Terminal className="w-12 h-12 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-glow text-primary mb-2">NEXUS</h1>
          <p className="text-sm text-muted-foreground">System Overlay Hub</p>
          <p className="text-xs text-muted-foreground/60 mt-4">Swipe or tap edges to open drawers</p>
        </div>
      </div>

      {/* Left Edge Trigger - AI Hub */}
      <button
        className="absolute left-0 top-1/2 -translate-y-1/2 w-12 h-32 bg-primary/10 hover:bg-primary/20 border-r border-primary/30 flex items-center justify-center transition-all group rounded-r-2xl"
        onClick={() => setLeftOpen(true)}
      >
        <div className="flex flex-col items-center gap-1">
          <Sparkles className="w-5 h-5 text-primary group-hover:text-glow" />
          <ChevronRight className="w-4 h-4 text-primary/60" />
        </div>
      </button>

      {/* Right Edge Trigger - Social Hub */}
      <button
        className="absolute right-0 top-1/2 -translate-y-1/2 w-12 h-32 bg-secondary/10 hover:bg-secondary/20 border-l border-secondary/30 flex items-center justify-center transition-all group rounded-l-2xl"
        onClick={() => setRightOpen(true)}
      >
        <div className="flex flex-col items-center gap-1">
          <Share2 className="w-5 h-5 text-secondary group-hover:text-glow" />
          <ChevronLeft className="w-4 h-4 text-secondary/60" />
        </div>
      </button>

      {/* Top Edge Trigger - Apps */}
      <button
        className="absolute top-0 left-1/2 -translate-x-1/2 h-12 w-32 bg-primary/10 hover:bg-primary/20 border-b border-primary/30 flex items-center justify-center transition-all group rounded-b-2xl"
        onClick={() => setTopOpen(true)}
      >
        <div className="flex items-center gap-2">
          <Grid3X3 className="w-5 h-5 text-primary group-hover:text-glow" />
          <ChevronDown className="w-4 h-4 text-primary/60" />
        </div>
      </button>

      {/* Bottom Edge Trigger - Task Bar */}
      <button
        className="absolute bottom-0 left-1/2 -translate-x-1/2 h-12 w-32 bg-primary/10 hover:bg-primary/20 border-t border-primary/30 flex items-center justify-center transition-all group rounded-t-2xl"
        onClick={() => setBottomOpen(true)}
      >
        <div className="flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-primary group-hover:text-glow" />
          <ChevronUp className="w-4 h-4 text-primary/60" />
        </div>
      </button>

      {/* Corner Indicators */}
      <div className="absolute top-4 left-4 text-xs text-muted-foreground/40 flex items-center gap-1">
        <Sparkles className="w-3 h-3" /> AI
      </div>
      <div className="absolute top-4 right-4 text-xs text-muted-foreground/40 flex items-center gap-1">
        Social <Share2 className="w-3 h-3" />
      </div>
      <div className="absolute bottom-4 left-4 text-xs text-muted-foreground/40">
        v1.0.0
      </div>
      <div className="absolute bottom-4 right-4 text-xs text-muted-foreground/40">
        Nexus OS
      </div>

      {/* Drawers */}
      <LeftDrawer open={leftOpen} onOpenChange={setLeftOpen} />
      <RightDrawer open={rightOpen} onOpenChange={setRightOpen} />
      <TopDrawer open={topOpen} onOpenChange={setTopOpen} onLaunchApp={launchApp} />
      <BottomDrawer open={bottomOpen} onOpenChange={setBottomOpen} />
    </div>
  );
};

export default MainHub;
