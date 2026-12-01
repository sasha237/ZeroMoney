import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const viteBin = fileURLToPath(new URL('./node_modules/vite/bin/vite.js', import.meta.url));

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:5173',
    channel: 'chrome',
    viewport: { width: 1600, height: 900 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `"${process.execPath}" "${viteBin}" packages/client --config packages/client/vite.config.ts --port 5173`,
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: true,
  },
});
