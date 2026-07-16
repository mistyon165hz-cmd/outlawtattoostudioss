import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  base: mode === 'production' ? '/portal/' : '/',
  build: {
    outDir: '../public/portal',
    emptyOutDir: true,
  },
  server: {
    port: 5180,
    proxy: {
      // Portal login creation uses the production serverless API locally
      '/api': {
        target: 'https://outlawtattoostudioss-main.vercel.app',
        changeOrigin: true,
        secure: true,
      },
    },
  },
}));
