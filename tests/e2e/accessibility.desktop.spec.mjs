import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mockBrowser } from './browser-fixtures.mjs';
import es from '../../src/locales/es.json' with { type: 'json' };
import en from '../../src/locales/en.json' with { type: 'json' };

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
async function audit(page, testInfo, label) {
    const result = await new AxeBuilder({ page }).withTags(tags).analyze();
    await testInfo.attach('axe-' + label, { body: JSON.stringify({ violations: result.violations, incomplete: result.incomplete }, null, 2), contentType: 'application/json' });
    expect.soft(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(n => ({ target: n.target, summary: n.failureSummary })) })), label).toEqual([]);
}

test('WCAG automated public content and games in both themes', async ({ page, context }, testInfo) => {
    test.setTimeout(180_000);
    await mockBrowser(context);
    for (const [language, theme, routes] of [
        ['es', 'light', ['/', '/services', '/portfolio', '/portfolio/menupro', '/bio', '/cv', '/blog', '/blog/articulo-e2e', '/games/wordle', '/games/arrow-cube', '/games/cryptogram', '/games/tantrix']],
        ['en', 'dark', ['/en', '/en/services', '/en/portfolio/menupro', '/en/blog/articulo-e2e', '/en/games/wordle', '/en/games/arrow-cube', '/en/games/cryptogram', '/en/games/tantrix']],
    ]) {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        for (const route of routes) {
            await page.goto(route);
            await expect(page.locator('html')).toHaveAttribute('lang', language);
            if ((await page.locator('html').getAttribute('class') || '').split(' ').includes('dark') !== (theme === 'dark')) {
                const locale = language === 'es' ? es : en;
                const label = locale.header.themeToggle.replace('{{mode}}', locale.header[theme]);
                await page.getByRole('button', { name: label }).click();
            }
            if (theme === 'dark') await expect(page.locator('html')).toHaveClass(/\bdark\b/);
            else await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
            await expect(page.locator('main h1')).toBeVisible();
            if (route.includes('/games/')) await expect(page.locator('main section[aria-label]')).toBeVisible();
            await audit(page, testInfo, route.replaceAll('/', '-') + '-' + theme);
        }
    }
});

test('keyboard skip link and portfolio dialog restore focus', async ({ page, context }, testInfo) => {
    await mockBrowser(context);
    await page.goto('/portfolio');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: es.header.skipContent })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
    const details = page.getByRole('button', { name: es.portfolio.detailsOf.replace('{{title}}', 'MenuPro') });
    await details.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await audit(page, testInfo, 'portfolio-dialog');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(details).toBeFocused();
});

test('legal pages are readable in light and dark mode', async ({ page, context }, testInfo) => {
    test.setTimeout(60_000);
    await mockBrowser(context);
    for (const theme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme: theme });
        for (const path of ['/privacidad', '/condiciones-del-servicio', '/eliminacion-de-datos']) {
            await page.goto(path);
            await expect(page.locator('main h1')).toBeVisible();
            await audit(page, testInfo, path.slice(1) + '-' + theme);
        }
    }
});

test('responsive reflow matrix for public journeys', async ({ page, context }) => {
    test.setTimeout(120_000);
    await mockBrowser(context);
    for (const [width, route] of [[320, '/services'], [375, '/en/portfolio/menupro'], [430, '/blog/articulo-e2e'], [768, '/en/cv'], [1024, '/portfolio'], [1280, '/en'], [1920, '/']]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(route);
        await expect(page.locator('main h1')).toBeVisible();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), { message: route + ' / ' + width }).toBe(true);
    }
});

test('authenticated tools: accessible Kanban movement, places form and MTG result', async ({ page, context }, testInfo) => {
    test.setTimeout(120_000);
    await mockBrowser(context, { authenticated: true });
    await page.goto('/kanban');
    const card = page.locator('article').filter({ has: page.getByRole('button', { name: 'Tarjeta E2E', exact: true }) });
    await expect(card).toBeVisible();
    await card.locator('summary').focus();
    await page.keyboard.press('Enter');
    await card.getByRole('combobox').selectOption('column:fixture-done');
    const request = page.waitForRequest(req => req.url().endsWith('/api/data/kanban_reorder_cards'));
    await card.getByRole('button', { name: es.kanban.moveCard }).focus();
    await page.keyboard.press('Enter');
    expect((await request).postDataJSON().payload.p_updates).toContainEqual({ id: 'fixture-card', column_id: 'fixture-done', position: 0 });
    await expect(page.getByRole('button', { name: 'Tarjeta E2E', exact: true })).toBeFocused();
    await expect(page.getByRole('status').filter({ hasText: 'Tarjeta E2E' })).toContainText('Hecho');
    await audit(page, testInfo, 'kanban');
    await page.goto('/places');
    await expect(page.getByRole('button', { name: 'Café E2E' })).toBeVisible();
    await audit(page, testInfo, 'places');
    await page.getByRole('button', { name: es.places.addPlace }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await audit(page, testInfo, 'places-form');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.goto('/mtg');
    await page.getByRole('combobox', { name: 'Formato', exact: true }).selectOption('standard');
    await page.getByLabel('Lista del mazo').fill('4 Starscape Cleric\n56 Swamp');
    await page.getByRole('button', { name: 'Analizar mazo' }).click();
    await expect(page.getByText('Orzhov E2E', { exact: true })).toBeVisible();
    await audit(page, testInfo, 'mtg-result');
});

test('games can select and place a tile or remove an arrow without dragging', async ({ page, context }) => {
    test.setTimeout(60_000);
    await mockBrowser(context);
    await page.goto('/games/tantrix');
    await page.getByRole('button', { name: es.tantrix.selectMode }).focus();
    await page.keyboard.press('Enter');
    const tile = page.locator('.tantrix-tray-tile').first();
    await tile.focus();
    await page.keyboard.press('Enter');
    const destination = page.getByRole('combobox', { name: es.tantrix.destination });
    await expect(destination).toBeFocused();
    await destination.selectOption({ index: 1 });
    await page.getByRole('button', { name: es.tantrix.placeSelected }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.tantrix-board-tile')).toHaveCount(1);
    await expect(page.locator('.tantrix-board-tile')).toBeFocused();
    await page.goto('/games/arrow-cube');
    await page.getByRole('button', { name: es.arrowCube.hint }).focus();
    await page.keyboard.press('Enter');
    const feedback = page.locator('.arrow-cube-game [role=status]');
    await expect(feedback).toContainText('Pista');
    const number = (await feedback.textContent()).match(/\d+/)[0];
    const arrow = page.getByRole('combobox', { name: es.arrowCube.chooseArrow });
    const options = await arrow.locator('option').allTextContents();
    const index = options.findIndex(label => label.startsWith('Flecha ' + number + ' ·'));
    expect(index).toBeGreaterThan(0);
    await arrow.selectOption({ index });
    await page.getByRole('button', { name: es.arrowCube.tryArrow }).focus();
    await page.keyboard.press('Enter');
    await expect(feedback).toContainText('retirada');
});
