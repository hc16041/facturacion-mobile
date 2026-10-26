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
  },
};

export default config;
