import { test, expect } from '@playwright/test';
import { mockBrowser } from './browser-fixtures.mjs';
import es from '../../src/locales/es.json' with { type: 'json' };

test('mobile navigation opens, expands games, closes and navigates', async ({ page, context }) => {
    await mockBrowser(context);
    await page.goto('/');
    const menu = page.getByRole('button', { name: es.header.menuToggle });
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await menu.click();
    const nav = page.getByRole('navigation', { name: es.header.mainNavigation });
    await expect(nav).toBeVisible();
    await nav.getByRole('button', { name: es.header.games }).click();
    await nav.getByRole('link', { name: new RegExp(es.header.wordle) }).click();
    await expect(page).toHaveURL('/games/wordle');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await menu.click();
    await nav.getByRole('link', { name: es.header.bio }).click();
    await expect(page).toHaveURL('/bio');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
});
