/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' => works on Firebase Hosting AND GitHub Pages (any sub-path) without changes.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5173 },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
