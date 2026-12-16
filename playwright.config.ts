import { defineConfig, devices } from '@playwright/test';

/** E2E smoke tests against the production build served from a sub-folder, like GitHub Pages. */
export default defineConfig({
  testDir: './e2e',
  reporter: [['list'], ['html', { outputFolder: 'e2e-report', open: 'never' }]],
  use: { baseURL: 'http://localhost:4173/haus198/' },
  webServer: {
    command: 'VITE_BASE=/haus198/ npm run build && npx vite preview --port 4173 --base /haus198/',
    url: 'http://localhost:4173/haus198/',
    reuseExistingServer: true,
    timeout: 180_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
});
