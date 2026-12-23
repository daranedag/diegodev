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

test('commercial content is discoverable and fits the viewport', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/');
    await page.locator('main a[href="/services"]').click();
    await expect(page).toHaveURL('/services');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await page.locator('main a[href="/portfolio/menupro"]').click();
    await expect(page).toHaveURL('/portfolio/menupro');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('MenuPro');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test('language and theme persist on reload', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await page.getByRole('button', { name: es.header.themeToggle.replace('{{mode}}', es.header.dark) }).click();
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await page.getByRole('link', { name: es.header.languageToggle }).click();
    await expect(page).toHaveURL('/en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('header a[href="/en/portfolio"]').first()).toHaveAttribute('href', '/en/portfolio');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});

test('English URL has localized SSR, canonical and reciprocal language links', async ({ browser }) => {
    test.setTimeout(90_000);
    const context = await browser.newContext({ baseURL: 'http://localhost:4317', javaScriptEnabled: false, locale: 'es-CL' });
    try {
        await mockBrowser(context);
        const page = await context.newPage();
        const base = 'https://www.diegui.dev';
        for (const path of ['/en', '/en/bio', '/en/cv', '/en/portfolio', '/en/blog', '/en/games/wordle', '/en/games/arrow-cube', '/en/games/cryptogram', '/en/games/tantrix']) {
            expect((await page.goto(path)).status()).toBe(200);
            await expect(page.locator('html')).toHaveAttribute('lang', 'en');
            await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', base + path);
            const spanishAlternate = await page.locator('link[rel="alternate"][hreflang="es"]').getAttribute('href');
            expect(new URL(spanishAlternate).href).toBe(base + (path.slice(3) || '/'));
            await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', base + path);
            const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
            expect(graph).toContainEqual(expect.objectContaining({ '@id': `${base}${path}#webpage`, inLanguage: 'en' }));
            await expect(page.locator('main')).toBeVisible();
        }
        expect((await page.goto('/en/mtg')).status()).toBe(404);
        expect((await page.goto('/en/privacidad')).status()).toBe(404);
    } finally { await context.close(); }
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
    const sitemap = await request.get('/sitemap.xml');
    expect(await sitemap.text()).not.toContain('<loc>');
    const health = await request.get('/api/health');
    expect(await health.json()).toMatchObject({ status: 'ok', service: 'diegodev-bff' });
});

test('unknown public route returns 404', async ({ page }) => {
    const response = await page.goto('/e2e-page-does-not-exist');
    expect(response.status()).toBe(404);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: es.notfound.title })).toBeVisible();
});
