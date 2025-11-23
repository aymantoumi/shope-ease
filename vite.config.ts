import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import solidPlugin from 'vite-plugin-solid';
import devtools from 'solid-devtools/vite';

export default defineConfig({
  plugins: [devtools(), solidPlugin(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3500',
        changeOrigin: true,
      },
      '/auth': {
        target: 'http://localhost:3500', 
        changeOrigin: true,
      },
      '/users': {
        target: 'http://localhost:3500',
        changeOrigin: true,
      },
      '/products': {
        target: 'http://localhost:3500',
        changeOrigin: true,
      },
      '/orders': {
        target: 'http://localhost:3500',
        changeOrigin: true,
      },
      '/passport': {
        target: 'http://localhost:3500',
        changeOrigin: true,
      }
    },
  },
  build: {
    target: 'esnext',
  },
});