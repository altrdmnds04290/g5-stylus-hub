import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Settings, Server, Globe, Monitor, RefreshCw, CheckCircle, XCircle
} from "lucide-react";
import { 
  type AIBackend, type AIConfig, 
  getAIConfig, setAIConfig, 
  checkOllamaStatus, checkPuterStatus, listModels 
} from "@/lib/ai-service";

interface AISettingsProps {
  onClose: () => void;
}

const AISettings = ({ onClose }: AISettingsProps) => {
  const [config, setLocalConfig] = useState<AIConfig>(getAIConfig());
  const [ollamaOnline, setOllamaOnline] = useState<boolean | null>(null);
  const [puterOnline, setPuterOnline] = useState<boolean | null>(null);
  const [models, setModels] = useState<string[]>([]);
  const [checking, setChecking] = useState(false);

  const checkStatus = async () => {
    setChecking(true);
    const [ollama, puter] = await Promise.all([
      checkOllamaStatus(config.ollamaUrl),
      checkPuterStatus(),
    ]);
    setOllamaOnline(ollama);
    setPuterOnline(puter);
    
    if (config.backend === "ollama" && ollama) {
      const result = await listModels();
      setModels(result.models);
    } else if (config.backend === "puter") {
      const result = await listModels();
      setModels(result.models);
    }
    setChecking(false);
  };

  useEffect(() => { checkStatus(); }, []);

  const updateConfig = (partial: Partial<AIConfig>) => {
    const updated = setAIConfig(partial);
    setLocalConfig(updated);
  };

  const StatusBadge = ({ online }: { online: boolean | null }) => {
    if (online === null) return <Badge variant="outline" className="text-xs">Unknown</Badge>;
    return online 
      ? <Badge className="bg-emerald-600 text-xs"><CheckCircle className="w-3 h-3 mr-1" />Online</Badge>
      : <Badge variant="destructive" className="text-xs"><XCircle className="w-3 h-3 mr-1" />Offline</Badge>;
  };

  return (
    <div className="space-y-4 p-4 overflow-y-auto max-h-[60vh]">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-primary flex items-center gap-2">
          <Settings className="w-4 h-4" /> AI Configuration
        </h3>
        <Button variant="ghost" size="sm" onClick={checkStatus} disabled={checking}>
          <RefreshCw className={`w-3 h-3 mr-1 ${checking ? "animate-spin" : ""}`} />
          Check
        </Button>
      </div>

      {/* Backend Selector */}
      <div className="space-y-2">
        <Label className="text-xs">Active Backend</Label>
        <div className="grid grid-cols-3 gap-2">
          {([
            { id: "ollama" as AIBackend, icon: Server, label: "Ollama", sub: "localhost" },
            { id: "puter" as AIBackend, icon: Monitor, label: "Puter.js", sub: "browser" },
            { id: "online" as AIBackend, icon: Globe, label: "Online", sub: "API" },
          ]).map((b) => (
            <Button
              key={b.id}
              variant={config.backend === b.id ? "default" : "outline"}
              size="sm"
              className={`flex-col h-auto py-2 ${config.backend === b.id ? "glow-primary" : ""}`}
              onClick={() => updateConfig({ backend: b.id })}
            >
              <b.icon className="w-4 h-4 mb-1" />
              <span className="text-xs">{b.label}</span>
              <span className="text-[10px] opacity-60">{b.sub}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Status */}
      <Card className="p-3 bg-muted/30 border-border space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs">Ollama (localhost:11434)</span>
          <StatusBadge online={ollamaOnline} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs">Puter.js (browser)</span>
          <StatusBadge online={puterOnline} />
        </div>
      </Card>

      {/* Ollama Config */}
      {config.backend === "ollama" && (
        <div className="space-y-2">
          <Label className="text-xs">Ollama URL</Label>
          <Input
            value={config.ollamaUrl}
            onChange={(e) => updateConfig({ ollamaUrl: e.target.value })}
            className="bg-input border-border text-xs"
            placeholder="http://localhost:11434"
          />
          <Label className="text-xs">Model</Label>
          {models.length > 0 ? (
            <Select value={config.ollamaModel} onValueChange={(v) => updateConfig({ ollamaModel: v })}>
              <SelectTrigger className="bg-input border-border text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {models.map((m) => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input
              value={config.ollamaModel}
              onChange={(e) => updateConfig({ ollamaModel: e.target.value })}
              className="bg-input border-border text-xs"
              placeholder="llama3.2"
            />
          )}
        </div>
      )}

      {/* Puter Config */}
      {config.backend === "puter" && (
        <div className="space-y-2">
          <Label className="text-xs">Puter.js Model</Label>
          <Select value={config.puterModel} onValueChange={(v) => updateConfig({ puterModel: v })}>
            <SelectTrigger className="bg-input border-border text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {models.map((m) => (
                <SelectItem key={m} value={m}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-[10px] text-muted-foreground">Puter.js: free AI via browser, no login required</p>
        </div>
      )}

      {/* Online Config */}
      {config.backend === "online" && (
        <div className="space-y-2">
          <Label className="text-xs">API Endpoint</Label>
          <Input
            value={config.onlineUrl}
            onChange={(e) => updateConfig({ onlineUrl: e.target.value })}
            className="bg-input border-border text-xs"
            placeholder="https://api.openai.com/v1/chat/completions"
          />
          <Label className="text-xs">API Key</Label>
          <Input
            type="password"
            value={config.onlineApiKey}
            onChange={(e) => updateConfig({ onlineApiKey: e.target.value })}
            className="bg-input border-border text-xs"
            placeholder="sk-..."
          />
        </div>
      )}

      <Button onClick={onClose} className="w-full" size="sm">Done</Button>
    </div>
  );
};

export default AISettings;
