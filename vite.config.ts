import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

/**
 * Configuração do Vite para o projeto frontend-app (Portal do Cliente).
 * @see https://vitejs.dev/config/
 */
export default defineConfig({
  plugins: [react()],
  base: '/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3001,
    host: true,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
