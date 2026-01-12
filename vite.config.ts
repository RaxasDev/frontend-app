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
    rollupOptions: {
      /**
       * Suprime warning INVALID_ANNOTATION do @microsoft/signalr.
       * Bug conhecido: https://github.com/dotnet/aspnetcore/issues/55286
       * O warning é inofensivo - Rollup remove anotações PURE mal posicionadas.
       * TODO: Remover quando SignalR corrigir (acompanhar issue acima).
       */
      onwarn(warning, warn) {
        if (warning.code === 'INVALID_ANNOTATION' &&
            warning.id?.includes('@microsoft/signalr')) {
          return;
        }
        warn(warning);
      },
      output: {
        manualChunks: {
          // Vendor chunks - bibliotecas externas
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-ui': ['lucide-react', 'clsx', 'tailwind-merge', 'class-variance-authority'],
          'vendor-radix': [
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-label',
            '@radix-ui/react-slot',
          ],
          'vendor-forms': ['react-hook-form', '@hookform/resolvers', 'zod'],
          'vendor-utils': ['date-fns', 'dayjs', 'axios'],
          'vendor-state': ['zustand', '@tanstack/react-query'],
          'vendor-signalr': ['@microsoft/signalr'],
          'vendor-misc': ['sonner'],
        },
      },
    },
  },
});
