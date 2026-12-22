import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://localhost:4317';
export default defineConfig({
    testDir: './tests/e2e',
    forbidOnly: Boolean(process.env.CI),
    retries: 0,
    workers: 1,
    timeout: 30_000,
    expect: { timeout: 10_000 },
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
        baseURL, locale: 'es-CL', colorScheme: 'light', serviceWorkers: 'block',
        trace: 'retain-on-failure', screenshot: 'only-on-failure',
    },
    projects: [
        { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }, testMatch: ['**/public.spec.mjs', '**/*.desktop.spec.mjs'] },
        { name: 'mobile-chromium', use: { ...devices['Pixel 7'] }, testMatch: ['**/public.spec.mjs', '**/*.mobile.spec.mjs'] },
    ],
    webServer: {
        command: 'node --import ./tests/e2e/mock-upstream.mjs ./node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 4317',
        url: `${baseURL}/api/health`,
        reuseExistingServer: false,
        timeout: 120_000,
        env: { DIEGUI_E2E_SERVER: '1', PLAYWRIGHT_TEST: '1', SITE_INDEXABLE: 'false', NEXT_TELEMETRY_DISABLED: '1' },
    },
});
