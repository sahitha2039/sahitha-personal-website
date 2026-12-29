import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 7,
  timeout: 45_000,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4173', channel: 'chrome', actionTimeout: 6000 },
  webServer: { command: 'npx vite preview --host 127.0.0.1 --port 4173 --strictPort', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
});
