import { test, expect } from '@playwright/test';
import { mockBrowser } from '../e2e/browser-fixtures.mjs';
import { origin } from '../e2e/data.mjs';
import { ROUTES, OBSERVATION_MS } from './budgets.mjs';

for (const route of ROUTES) {
    test(`laboratory ${route}`, async ({ page, context }, testInfo) => {
        await mockBrowser(context);
        if (testInfo.project.name === 'mobile-chromium') {
            const cdp = await context.newCDPSession(page);
            await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        }
        let requestCount = 0, sessionReads = 0, articleReads = 0;
        page.on('request', request => {
            const url = new URL(request.url());
            if (url.origin !== origin) return;
            requestCount++;
            if (url.pathname === '/api/auth/get-session') sessionReads++;
            if (url.pathname === '/api/data/blog_posts' && request.method() === 'POST' && request.postDataJSON()?.filters?.some(filter => filter.field === 'slug')) articleReads++;
        });
        await page.addInitScript(() => {
            if (window !== window.top) return;
            performance.setResourceTimingBufferSize(1000);
            const supported = PerformanceObserver.supportedEntryTypes;
            const values = { lcpMs: null, cls: supported.includes('layout-shift') ? 0 : null, longTaskBlockingMs: supported.includes('longtask') ? 0 : null };
            let shiftWindowStart = -Infinity, lastShift = -Infinity, shiftValue = 0;
            const observers = [];
            const observe = (type, consume) => {
                if (!PerformanceObserver.supportedEntryTypes.includes(type)) return;
                const observer = new PerformanceObserver(list => list.getEntries().forEach(consume));
                observer.observe({ type, buffered: true });
                observers.push(() => { observer.takeRecords().forEach(consume); observer.disconnect(); });
            };
            observe('largest-contentful-paint', entry => { values.lcpMs = entry.startTime; });
            observe('layout-shift', entry => {
                if (entry.hadRecentInput) return;
                if (entry.startTime - lastShift >= 1000 || entry.startTime - shiftWindowStart >= 5000) {
                    shiftWindowStart = entry.startTime; shiftValue = 0;
                }
                lastShift = entry.startTime; shiftValue += entry.value;
                values.cls = Math.max(values.cls, shiftValue);
            });
            // Sum excess duration over 50ms in the observation window; not Lighthouse TBT or INP.
            observe('longtask', entry => { values.longTaskBlockingMs += Math.max(0, entry.duration - 50); });
            window.__dieguiLabSnapshot = () => {
                observers.forEach(flush => flush());
                const nav = performance.getEntriesByType('navigation')[0];
                const resources = performance.getEntriesByType('resource').filter(entry => new URL(entry.name).origin === location.origin);
                const scriptBytes = resources.filter(entry => /\.m?js$/i.test(new URL(entry.name).pathname) || entry.initiatorType === 'script').reduce((sum, entry) => sum + entry.encodedBodySize, 0);
                return {
                    ...values, ttfbMs: nav?.responseStart ?? null,
                    fcpMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
                    transferBytes: (nav?.transferSize ?? 0) + resources.reduce((sum, entry) => sum + entry.transferSize, 0),
                    scriptBytes,
                };
            };
        });
        const response = await page.goto(route, { waitUntil: 'load' });
        expect(response.status()).toBe(200);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page.getByRole('main')).toBeVisible();
        // Fixed post-load observation window, deliberately no user interaction.
        await page.waitForTimeout(OBSERVATION_MS);
        const snapshot = await page.evaluate(() => window.__dieguiLabSnapshot());
        const sample = { profile: testInfo.project.name, route, ...snapshot, requestCount, sessionReads, articleReads };
        await testInfo.attach('lab-sample', { body: JSON.stringify(sample), contentType: 'application/json' });
    });
}
