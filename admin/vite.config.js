import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  const appBase = process.env.VITE_APP_BASE || (process.env.VERCEL ? '/admin/' : '/');
  return {
  // Share the canonical logo/favicon assets with the customer frontend.
  publicDir: path.resolve(__dirname, '../frontend/public'),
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
