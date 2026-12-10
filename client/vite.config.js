import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // In development, forward /api requests to the Express server so the
    // browser sees one origin and the auth cookie just works.
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
