import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => {
  const appBase = process.env.VITE_APP_BASE || (process.env.VERCEL ? '/admin/' : '/');
  return {
  base: appBase,
  define: { 'import.meta.env.VITE_APP_BASE': JSON.stringify(appBase) },
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
      '/uploads': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
  };
});
