/**
 * Nexus AI Service Layer
 * Supports: Ollama (localhost), Puter.js (browser), and online fallbacks
 */

export type AIBackend = "ollama" | "puter" | "online";
export type AIModel = string;

export interface AIConfig {
  backend: AIBackend;
  ollamaUrl: string;
  ollamaModel: string;
  puterModel: string;
  onlineUrl: string;
  onlineApiKey: string;
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface GenerationRequest {
  type: "chat" | "image" | "music" | "video";
  prompt: string;
  messages?: ChatMessage[];
  model?: string;
}

export interface GenerationResponse {
  content: string;
  type: "text" | "image_url" | "audio_url" | "video_url";
  model: string;
  backend: AIBackend;
}

const DEFAULT_CONFIG: AIConfig = {
  backend: "ollama",
  ollamaUrl: "http://localhost:11434",
  ollamaModel: "llama3.2",
  puterModel: "gpt-4o-mini",
  onlineUrl: "",
  onlineApiKey: "",
};

// Persist config to localStorage
export function getAIConfig(): AIConfig {
  try {
    const stored = localStorage.getItem("nexus-ai-config");
    if (stored) return { ...DEFAULT_CONFIG, ...JSON.parse(stored) };
  } catch {}
  return DEFAULT_CONFIG;
}

export function setAIConfig(config: Partial<AIConfig>) {
  const current = getAIConfig();
  const updated = { ...current, ...config };
  localStorage.setItem("nexus-ai-config", JSON.stringify(updated));
  return updated;
}

// ========== OLLAMA ==========
async function ollamaChat(config: AIConfig, messages: ChatMessage[]): Promise<string> {
  const res = await fetch(`${config.ollamaUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.ollamaModel,
      messages,
      stream: false,
    }),
  });
  if (!res.ok) throw new Error(`Ollama error: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.message?.content || data.response || "";
}

async function ollamaGenerate(config: AIConfig, prompt: string): Promise<string> {
  const res = await fetch(`${config.ollamaUrl}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.ollamaModel,
      prompt,
      stream: false,
    }),
  });
  if (!res.ok) throw new Error(`Ollama error: ${res.status}`);
  const data = await res.json();
  return data.response || "";
}

async function ollamaListModels(config: AIConfig): Promise<string[]> {
  try {
    const res = await fetch(`${config.ollamaUrl}/api/tags`);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.models || []).map((m: any) => m.name);
  } catch {
    return [];
  }
}

// ========== PUTER.JS ==========
async function puterChat(messages: ChatMessage[], model?: string): Promise<string> {
  // puter.js is loaded globally via script tag
  const puter = (window as any).puter;
  if (!puter?.ai) throw new Error("Puter.js not loaded. Check your connection.");
  
  const lastMsg = messages[messages.length - 1]?.content || "";
  const result = await puter.ai.chat(lastMsg, { model: model || undefined });
  
  if (typeof result === "string") return result;
  if (result?.message?.content) return result.message.content;
  if (Array.isArray(result)) {
    return result.map((r: any) => r?.message?.content || r?.text || "").join("");
  }
  return JSON.stringify(result);
}

async function puterImageGen(prompt: string): Promise<string> {
  const puter = (window as any).puter;
  if (!puter?.ai) throw new Error("Puter.js not loaded.");
  
  const result = await puter.ai.txt2img(prompt);
  if (result instanceof Blob) {
    return URL.createObjectURL(result);
  }
  return typeof result === "string" ? result : "";
}

// ========== ONLINE (Generic OpenAI-compatible) ==========
async function onlineChat(config: AIConfig, messages: ChatMessage[]): Promise<string> {
  if (!config.onlineUrl || !config.onlineApiKey) {
    throw new Error("Online API not configured. Set URL and API key in settings.");
  }
  const res = await fetch(config.onlineUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.onlineApiKey}`,
    },
    body: JSON.stringify({
      messages,
      stream: false,
    }),
  });
  if (!res.ok) throw new Error(`Online API error: ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

// ========== UNIFIED API ==========
export async function generate(request: GenerationRequest): Promise<GenerationResponse> {
  const config = getAIConfig();
  const backend = config.backend;

  try {
    switch (request.type) {
      case "chat": {
        const messages = request.messages || [{ role: "user" as const, content: request.prompt }];
        let content: string;

        if (backend === "ollama") {
          content = await ollamaChat(config, messages);
        } else if (backend === "puter") {
          content = await puterChat(messages, config.puterModel);
        } else {
          content = await onlineChat(config, messages);
        }
        return { content, type: "text", model: config.ollamaModel, backend };
      }

      case "image": {
        if (backend === "puter") {
          const url = await puterImageGen(request.prompt);
          return { content: url, type: "image_url", model: "puter-img", backend };
        }
        // Ollama doesn't natively do image gen, use chat to describe
        if (backend === "ollama") {
          const content = await ollamaGenerate(config, 
            `Describe in detail the image that would be generated from this prompt: "${request.prompt}". Include visual details, colors, composition.`
          );
          return { content: `[Image Generation via Ollama]\n${content}`, type: "text", model: config.ollamaModel, backend };
        }
        return { content: "Image generation requires Puter.js backend", type: "text", model: "", backend };
      }

      case "music": {
        const musicPrompt = `You are a music composition AI. Describe the musical piece that would be created from this prompt: "${request.prompt}". Include tempo, instruments, mood, structure.`;
        let content: string;
        if (backend === "ollama") {
          content = await ollamaGenerate(config, musicPrompt);
        } else if (backend === "puter") {
          content = await puterChat([{ role: "user", content: musicPrompt }]);
        } else {
          content = await onlineChat(config, [{ role: "user", content: musicPrompt }]);
        }
        return { content: `[Music Generation]\n${content}`, type: "text", model: config.ollamaModel, backend };
      }

      case "video": {
        const videoPrompt = `You are a video generation AI. Describe the video that would be created from this prompt: "${request.prompt}". Include scenes, transitions, duration, visual style.`;
        let content: string;
        if (backend === "ollama") {
          content = await ollamaGenerate(config, videoPrompt);
        } else if (backend === "puter") {
          content = await puterChat([{ role: "user", content: videoPrompt }]);
        } else {
          content = await onlineChat(config, [{ role: "user", content: videoPrompt }]);
        }
        return { content: `[Video Generation]\n${content}`, type: "text", model: config.ollamaModel, backend };
      }
    }
  } catch (error) {
    throw error;
  }
}

export async function listModels(): Promise<{ backend: AIBackend; models: string[] }> {
  const config = getAIConfig();
  
  if (config.backend === "ollama") {
    const models = await ollamaListModels(config);
    return { backend: "ollama", models };
  }
  
  if (config.backend === "puter") {
    // Puter.js supported models
    return { 
      backend: "puter", 
      models: [
        "gpt-4o-mini", "gpt-4o", "gpt-4", "gpt-3.5-turbo",
        "claude-3-5-sonnet", "claude-3-haiku",
        "gemini-1.5-pro", "gemini-2.0-flash",
        "llama-3.1-70b", "llama-3.1-8b",
        "mistral-large", "mistral-small",
        "deepseek-chat", "deepseek-reasoner"
      ]
    };
  }
  
  return { backend: "online", models: ["custom"] };
}

export async function checkOllamaStatus(url?: string): Promise<boolean> {
  try {
    const res = await fetch(`${url || getAIConfig().ollamaUrl}/api/tags`, {
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function checkPuterStatus(): Promise<boolean> {
  return !!(window as any).puter?.ai;
}
