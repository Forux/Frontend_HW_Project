import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './test',
  timeout: 60_000,
  use: {
    headless: true,
    baseURL: 'http://localhost:4173',
    ...devices['Desktop Chromium'],
  },
  webServer: [
    {
      command: 'npm run dev -- --port 4001',
      port: 4001,
      reuseExistingServer: !process.env.CI,
      cwd: 'server',
      env: { PORT: '4001' },
    },
    {
      command: 'npm run dev -- --host --port 4173',
      port: 4173,
      reuseExistingServer: !process.env.CI,
      cwd: 'client',
      env: { VITE_API_BASE_URL: 'http://localhost:4001' },
    },
  ],
});
