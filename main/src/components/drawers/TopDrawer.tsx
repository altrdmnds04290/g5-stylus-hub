import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Terminal, 
  Settings, 
  Wifi, 
  Bluetooth, 
  Battery, 
  Sun,
  Moon,
  Volume2,
  Search,
  Grid3X3,
  Camera,
  Calculator,
  Calendar,
  Clock,
  Globe,
  FileText,
  Map
} from "lucide-react";
import { useState } from "react";
import type { AppId } from "@/components/MainHub";

interface TopDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLaunchApp: (id: AppId) => void;
}

const quickToggles = [
  { icon: Wifi, label: "WiFi", active: true },
  { icon: Bluetooth, label: "Bluetooth", active: false },
  { icon: Sun, label: "Brightness", active: true },
  { icon: Volume2, label: "Sound", active: true },
  { icon: Moon, label: "Dark Mode", active: true },
  { icon: Battery, label: "Battery", active: true },
];

const apps: { id: AppId; icon: any; label: string; color: string }[] = [
  { id: "terminal", icon: Terminal, label: "Terminal", color: "bg-emerald-600" },
  { id: "settings", icon: Settings, label: "Settings", color: "bg-slate-600" },
  { id: "camera", icon: Camera, label: "Camera", color: "bg-pink-600" },
  { id: "calculator", icon: Calculator, label: "Calculator", color: "bg-orange-600" },
  { id: "calendar", icon: Calendar, label: "Calendar", color: "bg-blue-600" },
  { id: "clock", icon: Clock, label: "Clock", color: "bg-purple-600" },
  { id: "browser", icon: Globe, label: "Browser", color: "bg-cyan-600" },
  { id: "notes", icon: FileText, label: "Notes", color: "bg-yellow-600" },
  { id: "maps", icon: Map, label: "Maps", color: "bg-green-600" },
];

const TopDrawer = ({ open, onOpenChange, onLaunchApp }: TopDrawerProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [toggleStates, setToggleStates] = useState(
    quickToggles.reduce((acc, t) => ({ ...acc, [t.label]: t.active }), {} as Record<string, boolean>)
  );

  const filteredApps = apps.filter(app => 
    app.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleQuick = (label: string) => {
    setToggleStates(prev => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="top" className="h-[70vh] bg-card border-b border-border p-0 flex flex-col">
        <SheetHeader className="p-4 border-b border-border">
          <SheetTitle className="text-primary text-glow flex items-center gap-2">
            <Grid3X3 className="w-5 h-5" />
            Apps & Tools
          </SheetTitle>
        </SheetHeader>

        {/* Search */}
        <div className="p-4 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search apps..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-input border-border"
            />
          </div>
        </div>

        {/* Quick Toggles */}
        <div className="p-4 border-b border-border">
          <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider">Quick Settings</p>
          <div className="grid grid-cols-6 gap-2">
            {quickToggles.map((toggle) => (
              <Button
                key={toggle.label}
                variant={toggleStates[toggle.label] ? "default" : "outline"}
                size="icon"
                className={`h-12 w-full ${toggleStates[toggle.label] ? "glow-primary" : ""}`}
                onClick={() => toggleQuick(toggle.label)}
              >
                <toggle.icon className="w-5 h-5" />
              </Button>
            ))}
          </div>
        </div>

        {/* Apps Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider">Applications</p>
          <div className="grid grid-cols-4 gap-4">
            {filteredApps.map((app) => (
              <button
                key={app.label}
                className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-muted/50 transition-colors active:scale-95"
                onClick={() => onLaunchApp(app.id)}
              >
                <div className={`w-14 h-14 rounded-2xl ${app.color} flex items-center justify-center glow-primary`}>
                  <app.icon className="w-7 h-7 text-white" />
                </div>
                <span className="text-xs text-muted-foreground">{app.label}</span>
              </button>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default TopDrawer;
