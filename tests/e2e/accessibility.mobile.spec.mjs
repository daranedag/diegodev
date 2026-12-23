import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mockBrowser } from './browser-fixtures.mjs';
import es from '../../src/locales/es.json' with { type: 'json' };

test('mobile menu, contact path and game reflow at narrow widths', async ({ page, context }, testInfo) => {
    test.setTimeout(90_000);
    await mockBrowser(context);
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto('/');
    await page.getByRole('button', { name: es.header.menuToggle }).click();
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    await testInfo.attach('axe-mobile-menu', { body: JSON.stringify({ violations: result.violations, incomplete: result.incomplete }), contentType: 'application/json' });
    expect(result.violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) }))).toEqual([]);
    await page.getByRole('navigation', { name: es.header.mainNavigation }).getByRole('link', { name: es.header.services }).click();
    await expect(page).toHaveURL('/services');
    await expect(page.locator('main a[href^="mailto:"]').first()).toBeVisible();
    for (const route of ['/services', '/games/wordle', '/games/arrow-cube', '/games/cryptogram', '/games/tantrix']) {
        await page.goto(route);
        await expect(page.locator('main h1')).toBeVisible();
        if (route.includes('/games/')) await expect(page.locator('main section[aria-label]')).toBeVisible();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), { message: route }).toBe(true);
    }
});
