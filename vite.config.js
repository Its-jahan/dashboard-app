import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for the dashboard application.
// The React plugin adds JSX support and hot-module reloading during development.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: true
  }
});