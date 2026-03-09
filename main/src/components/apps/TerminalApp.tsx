import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";

interface TerminalAppProps {
  onClose: () => void;
}

interface TermLine {
  type: "input" | "output" | "error";
  text: string;
}

const FILESYSTEM: Record<string, string[]> = {
  "/": ["home", "etc", "var", "tmp", "sdcard"],
  "/home": ["user"],
  "/home/user": ["Documents", "Downloads", "Pictures", "Music", ".bashrc"],
  "/sdcard": ["DCIM", "Download", "Music", "Pictures"],
  "/etc": ["hosts", "resolv.conf"],
};

const FILE_CONTENTS: Record<string, string> = {
  "/home/user/.bashrc": "# Nexus OS Terminal\nexport PS1='nexus@os:~$ '\nexport PATH=$PATH:/usr/local/bin\nalias ll='ls -la'",
  "/etc/hosts": "127.0.0.1 localhost\n::1 localhost\n127.0.0.1 nexus.local",
  "/etc/resolv.conf": "nameserver 8.8.8.8\nnameserver 8.8.4.4",
};

const TerminalApp = ({ onClose }: TerminalAppProps) => {
  const [lines, setLines] = useState<TermLine[]>([
    { type: "output", text: "╔══════════════════════════════════╗" },
    { type: "output", text: "║   NEXUS OS Terminal v1.0.0       ║" },
    { type: "output", text: "║   Type 'help' for commands       ║" },
    { type: "output", text: "╚══════════════════════════════════╝" },
  ]);
  const [input, setInput] = useState("");
  const [cwd, setCwd] = useState("/home/user");
  const [env, setEnv] = useState<Record<string, string>>({ USER: "nexus", HOME: "/home/user", SHELL: "/bin/bash" });
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
    inputRef.current?.focus();
  }, [lines]);

  const out = (text: string, type: TermLine["type"] = "output") =>
    setLines((p) => [...p, { type, text }]);

  const exec = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setHistory((p) => [...p, trimmed]);
    setHistIdx(-1);
    out(`nexus@os:${cwd}$ ${trimmed}`, "input");

    const [cmd, ...args] = trimmed.split(/\s+/);
    const arg = args.join(" ");

    switch (cmd) {
      case "help":
        out("Available commands:");
        out("  help        - Show this message");
        out("  ls          - List directory");
        out("  cd <dir>    - Change directory");
        out("  pwd         - Print working directory");
        out("  cat <file>  - Read file contents");
        out("  echo <text> - Print text");
        out("  whoami      - Current user");
        out("  date        - Current date/time");
        out("  clear       - Clear terminal");
        out("  uname       - System info");
        out("  env         - Environment variables");
        out("  export K=V  - Set environment variable");
        out("  ping <host> - Simulated ping");
        out("  curl <url>  - Simulated HTTP request");
        out("  ollama      - Check Ollama status");
        out("  neofetch    - System info display");
        break;

      case "ls": {
        const target = arg ? resolvePath(arg) : cwd;
        const entries = FILESYSTEM[target];
        if (entries) out(entries.join("  "));
        else out(`ls: cannot access '${arg}': No such file or directory`, "error");
        break;
      }

      case "cd": {
        if (!arg || arg === "~") { setCwd("/home/user"); break; }
        if (arg === "..") { setCwd(cwd.split("/").slice(0, -1).join("/") || "/"); break; }
        const target = resolvePath(arg);
        if (FILESYSTEM[target]) setCwd(target);
        else out(`cd: no such directory: ${arg}`, "error");
        break;
      }

      case "pwd": out(cwd); break;

      case "cat": {
        const path = resolvePath(arg);
        if (FILE_CONTENTS[path]) out(FILE_CONTENTS[path]);
        else out(`cat: ${arg}: No such file or directory`, "error");
        break;
      }

      case "echo": out(arg.replace(/\$(\w+)/g, (_, k) => env[k] || "")); break;
      case "whoami": out(env.USER); break;
      case "date": out(new Date().toString()); break;
      case "clear": setLines([]); break;
      case "uname": out(arg === "-a" ? "NexusOS 1.0.0 armv8l Android 13+ WebView" : "NexusOS"); break;

      case "env":
        Object.entries(env).forEach(([k, v]) => out(`${k}=${v}`));
        break;

      case "export": {
        const [k, ...v] = arg.split("=");
        if (k && v.length) {
          setEnv((p) => ({ ...p, [k]: v.join("=") }));
          out(`${k}=${v.join("=")}`);
        } else out("Usage: export KEY=VALUE", "error");
        break;
      }

      case "ping":
        out(`PING ${arg || "localhost"} 64 bytes: icmp_seq=1 ttl=64 time=0.042ms`);
        out(`PING ${arg || "localhost"} 64 bytes: icmp_seq=2 ttl=64 time=0.038ms`);
        out(`--- ${arg || "localhost"} ping statistics ---`);
        out("2 packets transmitted, 2 received, 0% packet loss");
        break;

      case "curl":
        if (arg.includes("localhost:11434")) {
          out('{"status":"Ollama is running"}');
        } else {
          out(`Fetching ${arg}...`);
          out("HTTP/1.1 200 OK");
          out("Content-Type: text/html");
        }
        break;

      case "ollama":
        out("Checking Ollama at localhost:11434...");
        fetch("http://localhost:11434/api/tags", { signal: AbortSignal.timeout(2000) })
          .then((r) => r.json())
          .then((d) => {
            out("✓ Ollama is running!");
            (d.models || []).forEach((m: any) => out(`  Model: ${m.name}`));
          })
          .catch(() => out("✗ Ollama not reachable. Start with: ollama serve", "error"));
        break;

      case "neofetch":
        out("        ╭─────────╮");
        out("  ╭─────┤ NEXUS   ├─────╮");
        out("  │     ╰─────────╯     │   OS: Nexus OS 1.0.0");
        out("  │   ┌───────────┐     │   Host: Android 13+");
        out("  │   │  ◉  ◉  ◉  │     │   Kernel: WebView");
        out("  │   │  ───────  │     │   Shell: nexus-sh");
        out("  │   └───────────┘     │   Terminal: Nexus Terminal");
        out("  ╰─────────────────────╯   Theme: Cyberpunk Cyan");
        break;

      default:
        out(`${cmd}: command not found. Type 'help' for available commands.`, "error");
    }
  };

  const resolvePath = (p: string): string => {
    if (p.startsWith("/")) return p;
    if (p.startsWith("~")) return `/home/user${p.slice(1)}`;
    return `${cwd}/${p}`.replace(/\/+/g, "/");
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col">
      <div className="flex items-center justify-between p-3 border-b border-border bg-card">
        <h2 className="text-primary text-glow font-bold text-sm font-mono">Terminal</h2>
        <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-0.5" onClick={() => inputRef.current?.focus()}>
        {lines.map((l, i) => (
          <pre key={i} className={`whitespace-pre-wrap break-all ${
            l.type === "input" ? "text-primary" : l.type === "error" ? "text-destructive" : "text-foreground"
          }`}>{l.text}</pre>
        ))}
      </div>
      <div className="flex items-center gap-1 p-2 border-t border-border bg-card">
        <span className="text-primary text-xs font-mono whitespace-nowrap">nexus@os:~$</span>
        <Input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") { exec(input); setInput(""); }
            if (e.key === "ArrowUp" && history.length) {
              const idx = histIdx < 0 ? history.length - 1 : Math.max(0, histIdx - 1);
              setHistIdx(idx);
              setInput(history[idx]);
            }
            if (e.key === "ArrowDown") {
              if (histIdx >= 0 && histIdx < history.length - 1) {
                setHistIdx(histIdx + 1);
                setInput(history[histIdx + 1]);
              } else {
                setHistIdx(-1);
                setInput("");
              }
            }
          }}
          className="bg-transparent border-none text-foreground text-xs font-mono focus-visible:ring-0 h-7 p-0"
          autoFocus
          spellCheck={false}
        />
      </div>
    </div>
  );
};

export default TerminalApp;
