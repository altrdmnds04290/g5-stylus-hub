import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "nexus-icon-192.png", "nexus-icon-512.png"],
      manifest: {
        name: "Nexus OS",
        short_name: "Nexus",
        description: "System Overlay Hub - AI, Social, Apps, Tasks",
        start_url: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#0d1117",
        theme_color: "#00ffff",
        categories: ["utilities", "productivity"],
        icons: [
          { src: "/nexus-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
          { src: "/nexus-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
      },
      workbox: {
        navigateFallbackDenylist: [/^\/~oauth/],
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
      },
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
