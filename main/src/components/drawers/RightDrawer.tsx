import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  Facebook, 
  Instagram, 
  Twitter, 
  Youtube, 
  Linkedin,
  MessageCircle,
  Share2,
  ExternalLink,
  Bell,
  Users
} from "lucide-react";

interface RightDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const socialPlatforms = [
  { 
    name: "Facebook", 
    icon: Facebook, 
    color: "bg-blue-600", 
    connected: true,
    notifications: 3 
  },
  { 
    name: "Instagram", 
    icon: Instagram, 
    color: "bg-gradient-to-br from-purple-600 to-pink-500", 
    connected: true,
    notifications: 12 
  },
  { 
    name: "Twitter/X", 
    icon: Twitter, 
    color: "bg-slate-800", 
    connected: false,
    notifications: 0 
  },
  { 
    name: "YouTube", 
    icon: Youtube, 
    color: "bg-red-600", 
    connected: true,
    notifications: 5 
  },
  { 
    name: "LinkedIn", 
    icon: Linkedin, 
    color: "bg-blue-700", 
    connected: false,
    notifications: 0 
  },
  { 
    name: "Discord", 
    icon: MessageCircle, 
    color: "bg-indigo-600", 
    connected: true,
    notifications: 28 
  },
];

const RightDrawer = ({ open, onOpenChange }: RightDrawerProps) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[85vw] sm:w-[400px] bg-card border-l border-border p-0 flex flex-col">
        <SheetHeader className="p-4 border-b border-border">
          <SheetTitle className="text-secondary text-glow flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            Social Hub
          </SheetTitle>
        </SheetHeader>

        {/* Quick Actions */}
        <div className="flex gap-2 p-3 bg-muted/50 border-b border-border">
          <Button variant="outline" size="sm" className="flex-1">
            <Bell className="w-4 h-4 mr-1" />
            <span className="text-xs">All (48)</span>
          </Button>
          <Button variant="outline" size="sm" className="flex-1">
            <Users className="w-4 h-4 mr-1" />
            <span className="text-xs">Followers</span>
          </Button>
        </div>

        {/* Social Platforms */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {socialPlatforms.map((platform) => (
            <Card 
              key={platform.name}
              className={`p-4 bg-muted/30 border-border hover:border-primary/50 transition-all cursor-pointer ${
                platform.connected ? "" : "opacity-60"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl ${platform.color} flex items-center justify-center`}>
                  <platform.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">{platform.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {platform.connected ? "Connected" : "Not connected"}
                  </p>
                </div>
                {platform.notifications > 0 && (
                  <div className="bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full">
                    {platform.notifications}
                  </div>
                )}
                <Button variant="ghost" size="icon">
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Connect More */}
        <div className="p-4 border-t border-border">
          <Button className="w-full glow-secondary bg-secondary hover:bg-secondary/80">
            <Share2 className="w-4 h-4 mr-2" />
            Connect More Platforms
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default RightDrawer;
