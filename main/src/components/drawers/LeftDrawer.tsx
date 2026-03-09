import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, Image, Music, Video, Send, Sparkles, Settings, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { generate, getAIConfig, type ChatMessage } from "@/lib/ai-service";
import AISettings from "@/components/AISettings";

interface LeftDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type AIMode = "chat" | "image" | "music" | "video";

const LeftDrawer = ({ open, onOpenChange }: LeftDrawerProps) => {
  const [mode, setMode] = useState<AIMode>("chat");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([
    { role: "ai", content: "Welcome to Nexus AI. Using " + getAIConfig().backend + " backend. Tap ⚙️ to configure." }
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const modes = [
    { id: "chat" as AIMode, icon: MessageSquare, label: "Chat" },
    { id: "image" as AIMode, icon: Image, label: "Image" },
    { id: "music" as AIMode, icon: Music, label: "Music" },
    { id: "video" as AIMode, icon: Video, label: "Video" },
  ];

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userInput = input;
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userInput }]);
    setLoading(true);

    try {
      const chatMessages: ChatMessage[] = mode === "chat" 
        ? [...messages.filter(m => m.role === "user").map(m => ({ role: "user" as const, content: m.content })),
           { role: "user" as const, content: userInput }]
        : [{ role: "user" as const, content: userInput }];

      const result = await generate({
        type: mode,
        prompt: userInput,
        messages: chatMessages,
      });

      setMessages(prev => [...prev, { role: "ai", content: result.content }]);
    } catch (error: any) {
      const config = getAIConfig();
      let errorMsg = error.message || "Unknown error";
      if (config.backend === "ollama" && errorMsg.includes("fetch")) {
        errorMsg = `Can't reach Ollama at ${config.ollamaUrl}. Is it running? Start with: ollama serve`;
      }
      setMessages(prev => [...prev, { role: "ai", content: `⚠️ Error: ${errorMsg}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[85vw] sm:w-[400px] bg-card border-r border-border p-0 flex flex-col">
        <SheetHeader className="p-4 border-b border-border">
          <SheetTitle className="text-primary text-glow flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            Nexus AI Hub
            <Button 
              variant="ghost" 
              size="icon" 
              className="ml-auto h-8 w-8"
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings className="w-4 h-4" />
            </Button>
          </SheetTitle>
        </SheetHeader>

        {showSettings ? (
          <AISettings onClose={() => setShowSettings(false)} />
        ) : (
          <>
            {/* Mode Selector */}
            <div className="flex gap-1 p-2 bg-muted/50">
              {modes.map((m) => (
                <Button
                  key={m.id}
                  variant={mode === m.id ? "default" : "ghost"}
                  size="sm"
                  className={`flex-1 ${mode === m.id ? "glow-primary" : ""}`}
                  onClick={() => setMode(m.id)}
                >
                  <m.icon className="w-4 h-4 mr-1" />
                  <span className="text-xs">{m.label}</span>
                </Button>
              ))}
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-lg ${
                    msg.role === "ai"
                      ? "bg-muted border border-border"
                      : "bg-primary/20 border border-primary/30 ml-8"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
              ))}
              {loading && (
                <div className="p-3 rounded-lg bg-muted border border-border flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">Generating...</span>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-border bg-muted/30">
              <div className="flex gap-2">
                <Textarea
                  placeholder={`Enter ${mode} prompt...`}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="min-h-[60px] bg-input border-border resize-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                />
                <Button 
                  size="icon" 
                  className="h-[60px] w-12 glow-primary"
                  onClick={handleSend}
                  disabled={loading}
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default LeftDrawer;
