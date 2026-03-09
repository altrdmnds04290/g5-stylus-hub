import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, ArrowLeft, ArrowRight, RotateCw, Globe, Lock } from "lucide-react";

interface BrowserAppProps {
  onClose: () => void;
}

const BOOKMARKS = [
  { title: "Google", url: "https://www.google.com" },
  { title: "YouTube", url: "https://www.youtube.com" },
  { title: "GitHub", url: "https://github.com" },
  { title: "Reddit", url: "https://www.reddit.com" },
  { title: "Wikipedia", url: "https://en.wikipedia.org" },
  { title: "Ollama", url: "http://localhost:11434" },
];

const BrowserApp = ({ onClose }: BrowserAppProps) => {
  const [url, setUrl] = useState("");
  const [activeUrl, setActiveUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = (target?: string) => {
    let final = target || url;
    if (!final.startsWith("http")) final = `https://${final}`;
    setActiveUrl(final);
    setUrl(final);
    setLoading(true);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 border-b border-border bg-card">
        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" disabled>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" disabled>
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => navigate()}>
          <RotateCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
        <div className="flex-1 flex items-center bg-input rounded-md px-2">
          {activeUrl.startsWith("https") ? (
            <Lock className="w-3 h-3 text-primary shrink-0 mr-1" />
          ) : (
            <Globe className="w-3 h-3 text-muted-foreground shrink-0 mr-1" />
          )}
          <Input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && navigate()}
            className="bg-transparent border-none text-xs h-8 focus-visible:ring-0 p-0"
            placeholder="Enter URL..."
          />
        </div>
      </div>

      {/* Content */}
      {activeUrl ? (
        <iframe
          src={activeUrl}
          className="flex-1 w-full bg-white"
          onLoad={() => setLoading(false)}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          title="Browser"
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <Globe className="w-16 h-16 text-primary/30 mb-4" />
          <h3 className="text-lg font-bold text-foreground mb-6">Nexus Browser</h3>
          <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
            {BOOKMARKS.map((b) => (
              <button
                key={b.title}
                onClick={() => navigate(b.url)}
                className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-muted/50 transition-colors"
              >
                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center">
                  <span className="text-lg font-bold text-primary">{b.title[0]}</span>
                </div>
                <span className="text-xs text-muted-foreground">{b.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BrowserApp;
