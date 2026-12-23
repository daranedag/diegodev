import { test, expect } from '@playwright/test';
import { mockBrowser } from './browser-fixtures.mjs';
import { commercialCopy, commercialProjects } from '../../src/lib/commercial-content.mjs';

test('services and project pages expose bilingual content without JavaScript', async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({ baseURL: 'http://localhost:4317', javaScriptEnabled: false });
    try {
        await mockBrowser(context);
        const page = await context.newPage();
        for (const language of ['es', 'en']) {
            const prefix = language === 'en' ? '/en' : '';
            const copy = commercialCopy(language);
            expect((await page.goto(prefix + '/services')).status()).toBe(200);
            const main = page.locator('main');
            await expect(main.getByRole('heading', { level: 1 })).toHaveText(copy.title);
            await expect(main.getByRole('link', { name: copy.contact }).first()).toHaveAttribute('href', /^mailto:/);
            for (const area of copy.areas) await expect(page.locator('#' + area.id)).toContainText(area.name);
            for (const [question, answer] of copy.questions) {
                await expect(main.getByText(question, { exact: true })).toBeVisible();
                await expect(main.getByText(answer, { exact: true })).toBeVisible();
            }
            for (const project of commercialProjects(language)) {
                const path = prefix + project.path;
                expect((await page.goto(path)).status()).toBe(200);
                await expect(main.getByRole('heading', { level: 1 })).toHaveText(project.title);
                await expect(main.getByText(project.context, { exact: true })).toBeVisible();
                await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.diegui.dev' + path);
                await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', 'https://www.diegui.dev/en' + project.path);
                await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
            }
            expect((await page.goto(prefix + '/portfolio/unknown-project')).status()).toBe(404);
        }
    } finally { await context.close(); }
});
