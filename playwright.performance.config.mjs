import { defineConfig } from '@playwright/test';
import e2e from './playwright.config.mjs';

// The same isolated fixture server as E2E; never benchmark a real deployment
// with CI credentials or call external services from these browser runs.
export default defineConfig({
    ...e2e,
    testDir: './tests/performance',
    outputDir: './performance-results/playwright',
    repeatEach: 3,
    retries: 0,
    reporter: [['list'], ['./tests/performance/reporter.mjs']],
    use: { ...e2e.use, trace: 'off', screenshot: 'off', video: 'off' },
    projects: e2e.projects.map(project => ({ ...project, testMatch: '**/*.perf.mjs' })),
});
