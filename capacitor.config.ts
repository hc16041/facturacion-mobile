import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.facturacion.mobile',
  appName: 'Facturación',
  webDir: 'dist/Facturacion-Mobile/browser',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    Keyboard: {
      resize: 'native',
    },
    // Requests go through the native stack instead of the WebView. The app is
    // served from https://localhost, so a plain-HTTP API (local dev, or a LAN
    // server) would otherwise be blocked twice: by mixed-content rules and by
    // CORS. Native transport also removes the CORS dependency for every call.
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;
