# NEXUS OS - Complete Code Reference

> **Every file, every line, every system explained.**  
> Built with React + Vite + Tailwind + Capacitor + Puter.js + Ollama

---

## 📁 Project Structure

```
nexus-os/
├── index.html                        # Entry HTML with Puter.js + JetBrains Mono
├── capacitor.config.ts               # Capacitor native bridge config
├── vite.config.ts                    # Vite + PWA plugin config
├── tailwind.config.ts                # Tailwind with semantic design tokens
├── scripts/
│   └── termux-build.sh               # Full APK build script for Termux
├── public/
│   ├── manifest.json                  # PWA manifest
│   ├── nexus-icon-192.png             # App icon 192px
│   ├── nexus-icon-512.png             # App icon 512px
│   └── favicon.ico
├── src/
│   ├── main.tsx                       # React entry point
│   ├── App.tsx                        # Router setup
│   ├── index.css                      # Design system (HSL tokens, glows)
│   ├── pages/
│   │   └── Index.tsx                  # Landing → MainHub
│   ├── lib/
│   │   └── ai-service.ts             # Unified AI: Ollama + Puter.js + Online
│   ├── components/
│   │   ├── MainHub.tsx                # Core layout + app launcher + 4 edge triggers
│   │   ├── AISettings.tsx             # AI backend config panel
│   │   ├── drawers/
│   │   │   ├── LeftDrawer.tsx         # AI Hub (Chat/Image/Music/Video)
│   │   │   ├── RightDrawer.tsx        # Social Hub (FB/IG/YT/Discord/LinkedIn)
│   │   │   ├── TopDrawer.tsx          # App Grid + Quick Settings toggles
│   │   │   └── BottomDrawer.tsx       # Task Manager + Files + Cache
│   │   ├── apps/
│   │   │   ├── Calculator.tsx         # Fully functional calculator
│   │   │   ├── TerminalApp.tsx        # Shell emulator with filesystem + commands
│   │   │   ├── ClockApp.tsx           # Clock + Stopwatch + Timer
│   │   │   ├── CalendarApp.tsx        # Monthly calendar view
│   │   │   ├── CameraApp.tsx          # WebRTC camera with capture + save
│   │   │   ├── BrowserApp.tsx         # In-app browser with bookmarks
│   │   │   ├── NotesApp.tsx           # Notes app with localStorage persistence
│   │   │   └── SettingsApp.tsx        # System settings (WiFi/BT/volume/brightness)
│   │   └── ui/                        # shadcn/ui component library
```

---

## 🎨 Design System (`src/index.css`)

All colors use HSL values via CSS custom properties:

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | `220 20% 10%` | Main background |
| `--foreground` | `180 100% 90%` | Text color (cyan-white) |
| `--primary` | `180 100% 50%` | Cyan accent (buttons, glows) |
| `--secondary` | `270 60% 50%` | Purple accent (social hub) |
| `--muted` | `220 20% 18%` | Subtle backgrounds |
| `--border` | `180 50% 20%` | Borders (cyan tint) |
| `--destructive` | `0 70% 50%` | Error/delete actions |

**Custom utilities:**
- `.glow-primary` → Cyan box-shadow glow
- `.glow-secondary` → Purple box-shadow glow  
- `.text-glow` → Cyan text-shadow
- `.gradient-border` → Gradient border effect

---

## 🧠 AI Service (`src/lib/ai-service.ts`)

### Three backends:

#### 1. Ollama (localhost:11434)
- **Chat**: `POST /api/chat` with `{ model, messages, stream: false }`
- **Generate**: `POST /api/generate` with `{ model, prompt, stream: false }`
- **List Models**: `GET /api/tags` → `data.models[].name`
- **Status Check**: `GET /api/tags` with 3s timeout

#### 2. Puter.js (browser-based, no login)
- Loaded via `<script src="https://js.puter.com/v2/">` in index.html
- **Chat**: `puter.ai.chat(message, { model })` 
- **Image Gen**: `puter.ai.txt2img(prompt)` → returns Blob → `URL.createObjectURL`
- **Available models**: gpt-4o-mini, gpt-4o, claude-3-5-sonnet, claude-3-haiku, gemini-2.0-flash, llama-3.1-70b, deepseek-chat, deepseek-reasoner, mistral-large, + more
- **No API key needed** — runs entirely in browser

#### 3. Online (OpenAI-compatible)
- Any OpenAI-compatible API endpoint
- Requires URL + API key (stored in localStorage)
- `POST` with `{ messages, stream: false }`

### Config persistence
Stored in `localStorage` key `nexus-ai-config`

---

## 📱 Apps Reference

### Calculator (`apps/Calculator.tsx`)
- Full arithmetic: +, -, ×, ÷, %, ±
- Chained operations with display history
- State: `display`, `prev`, `op`, `fresh`

### Terminal (`apps/TerminalApp.tsx`)
- **Commands**: help, ls, cd, pwd, cat, echo, whoami, date, clear, uname, env, export, ping, curl, ollama, neofetch
- **Virtual filesystem**: `/home/user`, `/etc`, `/sdcard` with simulated files
- **History**: Arrow up/down for command history
- **Ollama check**: Real `fetch()` to `localhost:11434/api/tags`

### Clock (`apps/ClockApp.tsx`)
- **Clock tab**: Live time + date display
- **Stopwatch**: Start/stop/reset with centisecond precision
- **Timer**: Preset buttons (1m/3m/5m/10m), countdown with pulse animation at 0

### Calendar (`apps/CalendarApp.tsx`)
- Monthly grid view with today highlight
- Navigate months with chevron buttons
- Today card with date display

### Camera (`apps/CameraApp.tsx`)
- WebRTC `getUserMedia` with front/rear camera toggle
- Capture to canvas → PNG data URL
- Save/download captured photos
- Fullscreen black background

### Browser (`apps/BrowserApp.tsx`)
- URL bar with HTTPS lock indicator
- Iframe-based browsing with sandbox
- Bookmarks: Google, YouTube, GitHub, Reddit, Wikipedia, Ollama localhost

### Notes (`apps/NotesApp.tsx`)
- Create/edit/delete notes
- Persisted to `localStorage` key `nexus-notes`
- List view with timestamps, detail view with title + content

### Settings (`apps/SettingsApp.tsx`)
- Brightness/Volume sliders
- WiFi/Bluetooth/Dark Mode/Notifications toggles
- About section with version info

---

## 📐 Layout Architecture (`MainHub.tsx`)

```
┌────────────────────────────────┐
│        [Top Edge Trigger]       │  → Opens TopDrawer (Apps)
│                                 │
│ [Left]    NEXUS LOGO    [Right] │  → Left: AI Hub
│ [Edge]                  [Edge]  │  → Right: Social Hub
│                                 │
│       [Bottom Edge Trigger]     │  → Opens BottomDrawer (Tasks)
└────────────────────────────────┘
```

- Edge triggers are `<button>` elements positioned with `absolute`
- Drawers use shadcn `<Sheet>` component
- Apps render as fullscreen overlays (z-index 100)

---

## 🏗️ APK Build (`scripts/termux-build.sh`)

### Prerequisites (Termux)
```bash
pkg install nodejs-lts git openjdk-17 aapt2 dx apksigner wget zip unzip
```

### Build commands
```bash
bash scripts/termux-build.sh deps   # Install packages
bash scripts/termux-build.sh build  # Build APK
bash scripts/termux-build.sh full   # Install + build
bash scripts/termux-build.sh gradle # Set up Gradle wrapper
```

### What the build does:
1. `npm install` + `npx vite build` → `dist/`
2. Creates Android project structure with `AndroidManifest.xml`
3. Copies web build to `assets/public/`
4. Compiles Java (MainActivity, BootReceiver, OverlayService)
5. Converts to DEX with `dx`
6. Packages with `aapt2`
7. Signs with `apksigner`

### Launcher hooks in AndroidManifest:
```xml
<intent-filter>
    <action android:name="android.intent.action.MAIN" />
    <category android:name="android.intent.category.HOME" />
    <category android:name="android.intent.category.DEFAULT" />
</intent-filter>
```

### Java Classes:
- **MainActivity**: Fullscreen WebView, immersive mode, loads from assets or remote URL
- **BootReceiver**: Auto-starts on device boot
- **OverlayService**: Foreground service for system overlay persistence

---

## 🔧 Capacitor Config (`capacitor.config.ts`)

```typescript
appId: 'app.lovable.3dfa4b8dd7e848d9ab7c8bf835bffa62'
server: { url: 'https://...lovableproject.com', cleartext: true }
```

Enables hot-reload from Lovable preview + cleartext for Ollama localhost.

---

## 🌐 PWA Config (`vite.config.ts`)

- Auto-update service worker
- Caches all assets (JS, CSS, HTML, images, fonts)
- Denies caching on `/~oauth` routes
- Manifest: standalone, portrait, `#00ffff` theme

---

## 💡 Key Patterns

### State Management
- All state is React `useState` — no external state library
- AI config persists to `localStorage`
- Notes persist to `localStorage`
- No backend database required

### Theming
- All components use semantic Tailwind tokens (`bg-card`, `text-primary`, `border-border`)
- Never hardcoded colors in components
- Glow utilities for cyberpunk aesthetic

### App Launching
- `MainHub` holds `activeApp` state
- `TopDrawer` calls `onLaunchApp(id)` → closes drawer → renders app fullscreen
- Each app receives `onClose` callback to return to hub

---

## 🚀 Upgrade Path

Everything is upgradable by prompt. To extend:
- **Add new app**: Create `src/components/apps/NewApp.tsx`, add to `apps` array in `TopDrawer.tsx`, add case in `MainHub.tsx`
- **Add AI model**: Update `listModels()` in `ai-service.ts`
- **Add social platform**: Add to `socialPlatforms` array in `RightDrawer.tsx`
- **Add terminal command**: Add `case` in `TerminalApp.tsx` switch statement
- **Change theme**: Edit HSL values in `src/index.css`
