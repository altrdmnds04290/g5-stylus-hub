import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  Trash2, 
  Pin, 
  HardDrive,
  Folder,
  File,
  Image,
  Music,
  Video,
  Archive,
  RefreshCw,
  ChevronUp,
  X,
  MemoryStick,
  Cpu
} from "lucide-react";
import { useState } from "react";

interface BottomDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const pinnedApps = [
  { icon: Folder, label: "Files", color: "bg-yellow-600" },
  { icon: Image, label: "Gallery", color: "bg-pink-600" },
  { icon: Music, label: "Music", color: "bg-green-600" },
  { icon: Video, label: "Videos", color: "bg-red-600" },
];

const cacheItems = [
  { name: "System Cache", size: "1.2 GB", clearable: true },
  { name: "App Cache", size: "856 MB", clearable: true },
  { name: "Thumbnails", size: "234 MB", clearable: true },
  { name: "Downloads", size: "2.1 GB", clearable: false },
];

const BottomDrawer = ({ open, onOpenChange }: BottomDrawerProps) => {
  const [showFileSystem, setShowFileSystem] = useState(false);
  const [clearing, setClearing] = useState<string | null>(null);

  const handleClearCache = (name: string) => {
    setClearing(name);
    setTimeout(() => setClearing(null), 1500);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[80vh] bg-card border-t border-border p-0 flex flex-col rounded-t-3xl">
        {/* Pull Handle */}
        <div 
          className="flex justify-center py-2 cursor-pointer"
          onClick={() => setShowFileSystem(!showFileSystem)}
        >
          <div className="w-12 h-1.5 bg-muted-foreground/30 rounded-full" />
        </div>

        <SheetHeader className="px-4 pb-2 border-b border-border">
          <SheetTitle className="text-primary text-glow flex items-center gap-2">
            <Trash2 className="w-5 h-5" />
            Task Manager
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              onClick={() => setShowFileSystem(!showFileSystem)}
            >
              <ChevronUp className={`w-4 h-4 transition-transform ${showFileSystem ? "rotate-180" : ""}`} />
              <span className="ml-1 text-xs">Files</span>
            </Button>
          </SheetTitle>
        </SheetHeader>

        {/* File System View (Pull Up) */}
        {showFileSystem && (
          <div className="border-b border-border p-4 bg-muted/30">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <HardDrive className="w-4 h-4" />
                File System
              </p>
              <Button variant="ghost" size="sm">
                <Folder className="w-4 h-4 mr-1" />
                Dropbox
              </Button>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {[
                { icon: Folder, label: "Documents", count: 24 },
                { icon: Image, label: "Pictures", count: 1847 },
                { icon: Music, label: "Audio", count: 342 },
                { icon: Video, label: "Videos", count: 56 },
                { icon: Archive, label: "Archives", count: 12 },
                { icon: File, label: "Others", count: 89 },
              ].map((folder) => (
                <button
                  key={folder.label}
                  className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <folder.icon className="w-8 h-8 text-primary" />
                  <span className="text-xs">{folder.label}</span>
                  <span className="text-[10px] text-muted-foreground">{folder.count}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Pinned Apps */}
        <div className="p-4 border-b border-border">
          <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider flex items-center gap-2">
            <Pin className="w-3 h-3" />
            Pinned Apps
          </p>
          <div className="flex gap-3">
            {pinnedApps.map((app) => (
              <button
                key={app.label}
                className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-muted/50 transition-colors"
              >
                <div className={`w-12 h-12 rounded-xl ${app.color} flex items-center justify-center`}>
                  <app.icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs text-muted-foreground">{app.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* System Stats */}
        <div className="p-4 border-b border-border grid grid-cols-2 gap-3">
          <Card className="p-3 bg-muted/30 border-border">
            <div className="flex items-center gap-2 mb-2">
              <MemoryStick className="w-4 h-4 text-primary" />
              <span className="text-xs">RAM</span>
            </div>
            <Progress value={68} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">5.4 / 8 GB</p>
          </Card>
          <Card className="p-3 bg-muted/30 border-border">
            <div className="flex items-center gap-2 mb-2">
              <Cpu className="w-4 h-4 text-secondary" />
              <span className="text-xs">CPU</span>
            </div>
            <Progress value={42} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">42% usage</p>
          </Card>
        </div>

        {/* Cache Manager */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Cache & Storage</p>
            <Button variant="destructive" size="sm">
              <Trash2 className="w-3 h-3 mr-1" />
              Clear All
            </Button>
          </div>
          <div className="space-y-2">
            {cacheItems.map((item) => (
              <Card key={item.name} className="p-3 bg-muted/30 border-border flex items-center gap-3">
                <HardDrive className="w-5 h-5 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.size}</p>
                </div>
                {item.clearable && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={clearing === item.name}
                    onClick={() => handleClearCache(item.name)}
                  >
                    {clearing === item.name ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : (
                      <X className="w-3 h-3" />
                    )}
                  </Button>
                )}
              </Card>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default BottomDrawer;
