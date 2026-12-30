// playwright.config.mjs — pruebas automáticas del sitio (solo desarrollo, no se publican)
// Uso: npm run build && npm run pruebas    Informe: npm run pruebas:informe
import { defineConfig, devices } from '@playwright/test';

// Opcional: ruta de un Chromium ya instalado, para no descargar otro
const executablePath = process.env.CHROMIUM_LOCAL || undefined;
const chromium = { launchOptions: { executablePath } };

export default defineConfig({
  testDir: './pruebas',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:4329', locale: 'es-AR', trace: 'on-first-retry' },
  webServer: { command: 'node pruebas/servidor.mjs', url: 'http://localhost:4329', reuseExistingServer: false },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], ...chromium } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'celular-android', use: { ...devices['Pixel 7'], ...chromium } },
    { name: 'celular-iphone', use: { ...devices['iPhone 15'] } },
  ],
});
