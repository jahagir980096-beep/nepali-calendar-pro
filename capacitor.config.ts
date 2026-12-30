import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.jahangir.nepalicalendarpro',
  appName: 'NEPALI CALENDAR PRO',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: {
    allowMixedContent: false,
    backgroundColor: '#fdf2f3',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
