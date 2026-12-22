import { test, expect } from '@playwright/test';
import { mockBrowser } from './browser-fixtures.mjs';
import es from '../../src/locales/es.json' with { type: 'json' };

test('desktop links, current location and keyboard disclosure', async ({ page, context }) => {
    await mockBrowser(context);
    await page.goto('/');
    const navigation = page.getByRole('navigation', { name: es.header.mainNavigation });
    await navigation.getByRole('link', { name: es.header.portfolio }).click();
    await expect(page).toHaveURL('/portfolio');
    await expect(navigation.getByRole('link', { name: es.header.portfolio })).toHaveAttribute('aria-current', 'page');
    const games = navigation.getByRole('button', { name: es.header.games });
    await games.click();
    await expect(games).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(games).toHaveAttribute('aria-expanded', 'false');
    await expect(games).toBeFocused();
    await games.click();
    await navigation.getByRole('link', { name: new RegExp(es.header.wordle) }).click();
    await expect(page).toHaveURL('/games/wordle');
});
