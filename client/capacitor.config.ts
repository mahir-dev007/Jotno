import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.matrijotno.app',
  appName: 'Matri-Jotno',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true,
    allowNavigation: [
      'jotno-sigma.vercel.app',
      'fbfijgadrifsdwqhejdr.supabase.co',
      '*.youtube.com',
      '*.youtube-nocookie.com',
    ],
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#1E0B3B',
    },
  },
};

export default config;
