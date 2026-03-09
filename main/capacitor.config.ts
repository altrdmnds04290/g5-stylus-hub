import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.3dfa4b8dd7e848d9ab7c8bf835bffa62',
  appName: 'Nexus OS',
  webDir: 'dist',
  server: {
    url: 'https://3dfa4b8d-d7e8-48d9-ab7c-8bf835bffa62.lovableproject.com?forceHideBadge=true',
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
    },
  },
};

export default config;
