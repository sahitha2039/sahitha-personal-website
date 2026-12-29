import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Relative base so the build works from any static host or sub-folder.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5173 },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
