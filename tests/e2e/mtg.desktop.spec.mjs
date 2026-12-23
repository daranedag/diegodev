import { test, expect } from '@playwright/test';
import { mockBrowser } from './browser-fixtures.mjs';

async function fillDeck(page) {
    await page.getByRole('combobox', { name: 'Formato', exact: true }).selectOption('standard');
    await page.getByLabel('Nombre del mazo (opcional)').fill('Mazo E2E');
    await page.getByLabel('Lista del mazo').fill('4 Starscape Cleric\n56 Swamp');
}

test('authenticated MTG submits a deck, shows result and signs out', async ({ page, context }) => {
    await mockBrowser(context, { authenticated: true });
    await page.goto('/mtg');
    await expect(page.getByRole('heading', { name: 'MTG Agent' })).toBeVisible();
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
    await fillDeck(page);
    const requestPromise = page.waitForRequest(req => req.url().endsWith('/api/mtg/analyze') && req.method() === 'POST');
    await page.getByRole('button', { name: 'Analizar mazo' }).click();
    expect((await requestPromise).postDataJSON()).toMatchObject({ format_slug: 'standard', deck_name: 'Mazo E2E', raw_decklist: '4 Starscape Cleric\n56 Swamp' });
    await expect(page.getByText('Orzhov E2E', { exact: true })).toBeVisible();
    await expect(page.getByText('Fortaleza simulada')).toBeVisible();
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL('/');
});

test('MTG shows backend errors and lets the user retry', async ({ page, context }) => {
    await mockBrowser(context, { authenticated: true, analysisError: true });
    await page.goto('/mtg');
    await fillDeck(page);
    await page.getByRole('button', { name: 'Analizar mazo' }).click();
    await expect(page.getByText('Análisis no disponible (prueba)')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Analizar mazo' })).toBeEnabled();
});
