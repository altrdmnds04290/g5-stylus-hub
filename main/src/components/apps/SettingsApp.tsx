import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { X, Wifi, Bluetooth, Sun, Moon, Volume2, Bell, Shield, Info, Palette } from "lucide-react";

interface SettingsAppProps {
  onClose: () => void;
}

const SettingsApp = ({ onClose }: SettingsAppProps) => {
  const [settings, setSettings] = useState({
    wifi: true,
    bluetooth: false,
    darkMode: true,
    notifications: true,
    brightness: [75],
    volume: [60],
  });

  const toggle = (key: keyof typeof settings) =>
    setSettings((p) => ({ ...p, [key]: !p[key] }));

  const sections = [
    {
      title: "Connectivity",
      items: [
        { icon: Wifi, label: "WiFi", key: "wifi" as const, desc: "Connected to NexusNet" },
        { icon: Bluetooth, label: "Bluetooth", key: "bluetooth" as const, desc: "Not connected" },
      ],
    },
    {
      title: "Display",
      items: [
        { icon: Moon, label: "Dark Mode", key: "darkMode" as const, desc: "System theme" },
      ],
    },
    {
      title: "Notifications",
      items: [
        { icon: Bell, label: "Notifications", key: "notifications" as const, desc: "All apps" },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col">
      <div className="flex items-center justify-between p-3 border-b border-border bg-card">
        <h2 className="text-primary text-glow font-bold text-sm">Settings</h2>
        <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Sliders */}
        <Card className="p-4 bg-muted/30 border-border space-y-4">
          <div className="flex items-center gap-3">
            <Sun className="w-4 h-4 text-primary" />
            <span className="text-sm flex-1">Brightness</span>
            <span className="text-xs text-muted-foreground">{settings.brightness[0]}%</span>
          </div>
          <Slider value={settings.brightness} onValueChange={(v) => setSettings((p) => ({ ...p, brightness: v }))} max={100} step={1} />
          <div className="flex items-center gap-3 mt-4">
            <Volume2 className="w-4 h-4 text-primary" />
            <span className="text-sm flex-1">Volume</span>
            <span className="text-xs text-muted-foreground">{settings.volume[0]}%</span>
          </div>
          <Slider value={settings.volume} onValueChange={(v) => setSettings((p) => ({ ...p, volume: v }))} max={100} step={1} />
        </Card>

        {/* Toggle Sections */}
        {sections.map((section) => (
          <div key={section.title}>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">{section.title}</p>
            <Card className="bg-muted/30 border-border divide-y divide-border">
              {section.items.map((item) => (
                <div key={item.key} className="flex items-center gap-3 p-4">
                  <item.icon className="w-5 h-5 text-primary" />
                  <div className="flex-1">
                    <p className="text-sm">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch checked={settings[item.key] as boolean} onCheckedChange={() => toggle(item.key)} />
                </div>
              ))}
            </Card>
          </div>
        ))}

        {/* About */}
        <Card className="p-4 bg-muted/30 border-border">
          <div className="flex items-center gap-3">
            <Info className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm font-medium">Nexus OS v1.0.0</p>
              <p className="text-xs text-muted-foreground">Built with Lovable + React + Capacitor</p>
              <p className="text-xs text-muted-foreground">AI: Ollama + Puter.js</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default SettingsApp;
