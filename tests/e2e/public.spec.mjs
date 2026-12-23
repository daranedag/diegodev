import { test, expect } from '@playwright/test';
import { mockBrowser } from './browser-fixtures.mjs';
import es from '../../src/locales/es.json' with { type: 'json' };

test.beforeEach(async ({ context }) => { await mockBrowser(context); });

test('homepage renders, exposes noindex and has no horizontal scroll', async ({ page }) => {
    const response = await page.goto('/');
    expect(response.status()).toBe(200);
    expect(response.headers()['x-robots-tag']).toContain('noindex');
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText(es.home.aboutTitle)).toBeVisible();
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    expect(schema['@graph']).toEqual(expect.arrayContaining([expect.objectContaining({ '@type': 'Person', name: es.hero.name }), expect.objectContaining({ '@type': 'WebSite', url: 'https://www.diegui.dev/' })]));
    for (const link of schema['@graph'].find(node => node['@type'] === 'Person').sameAs) await expect(page.locator(`main a[href="${link}"]`)).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test('language and theme persist on reload', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await page.getByRole('button', { name: es.header.themeToggle.replace('{{mode}}', es.header.dark) }).click();
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await page.getByRole('button', { name: es.header.languageToggle }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
});

test('public route smoke: biography, portfolio, CV and games', async ({ page }) => {
    test.setTimeout(60_000);
    for (const path of ['/bio', '/portfolio', '/cv', '/blog', '/games/wordle', '/games/arrow-cube', '/games/cryptogram', '/games/tantrix']) {
        await test.step(path, async () => {
            const response = await page.goto(path);
            expect(response.status()).toBe(200);
            await expect(page.getByRole('main')).toBeVisible();
            const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
            const url = `https://www.diegui.dev${path}`;
            expect(schema['@graph']).toContainEqual(expect.objectContaining({ '@id': `${url}#webpage`, url }));
            if (path === '/bio') expect(schema['@graph']).toContainEqual(expect.objectContaining({ '@type': 'ProfilePage', mainEntity: { '@id': 'https://www.diegui.dev/bio#person' } }));
            if (path.startsWith('/games/')) expect(schema['@graph']).toContainEqual(expect.objectContaining({ '@type': 'WebApplication', url }));
        });
    }
});

test('legal pages, robots and health remain accessible', async ({ request }) => {
    for (const path of ['/privacidad', '/condiciones-del-servicio', '/eliminacion-de-datos']) {
        const response = await request.get(path);
        expect(response.ok()).toBeTruthy();
        expect(response.headers()['content-type']).toContain('text/html');
    }
    const robots = await request.get('/robots.txt');
    expect(await robots.text()).toContain('Disallow: /');
    const health = await request.get('/api/health');
    expect(await health.json()).toMatchObject({ status: 'ok', service: 'diegodev-bff' });
});

test('unknown public route returns 404', async ({ page }) => {
    const response = await page.goto('/e2e-page-does-not-exist');
    expect(response.status()).toBe(404);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: es.notfound.title })).toBeVisible();
});
