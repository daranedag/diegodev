import { test, expect } from '@playwright/test';
import { mockBrowser } from './browser-fixtures.mjs';
import { articleSlug, spanishOnlySlug, englishOnlySlug, origin } from './data.mjs';

test('blog renders fixture, opens article, sanitizes HTML and switches translation', async ({ page, context, request }) => {
    await mockBrowser(context);
    const articleRequests = [];
    page.on('request', req => {
        if (req.url().endsWith('/api/data/blog_posts') && req.method() === 'POST' && req.postDataJSON()?.filters?.some(filter => filter.field === 'slug')) articleRequests.push(req.postDataJSON());
    });
    const serverRendered = await request.get('/blog');
    expect(serverRendered.status()).toBe(200);
    expect(await serverRendered.text()).toContain('Artículo de prueba E2E');
    await page.goto('/blog');
    await expect(page.getByRole('heading', { name: 'Artículo de prueba E2E' })).toBeVisible();
    await page.getByRole('link', { name: /Artículo de prueba E2E/ }).click();
    await expect(page).toHaveURL(`/blog/${articleSlug}`);
    await expect(page.getByRole('heading', { level: 1, name: 'Artículo de prueba E2E' })).toBeVisible();
    await expect(page.getByText('Contenido íntegro de prueba.')).toBeVisible();
    await expect(page.locator('.blog-content script, .blog-content iframe, .blog-content [onerror]')).toHaveCount(0);
    expect(await page.evaluate(() => globalThis.__e2eXss)).toBeUndefined();
    expect(articleRequests).toHaveLength(0);
    await page.getByRole('link', { name: 'Cambiar idioma' }).click();
    await expect(page).toHaveURL(`/en/blog/${articleSlug}`);
    await expect(page.getByRole('heading', { name: 'E2E test article' })).toBeVisible();
    await expect(page.getByText('Full test content.')).toBeVisible();
    await expect(page.locator('.blog-content script, .blog-content iframe, .blog-content [onerror]')).toHaveCount(0);
    expect(articleRequests).toHaveLength(0);
});

test('article body and SEO metadata are visible without JavaScript', async ({ browser, request }) => {
    const context = await browser.newContext({ baseURL: origin, javaScriptEnabled: false, locale: 'es-CL' });
    try {
        await mockBrowser(context);
        const page = await context.newPage();
        const response = await page.goto(`/blog/${articleSlug}`);
        expect(response.status()).toBe(200);
        await expect(page.locator('article .blog-content')).toContainText('Contenido íntegro de prueba.');
        await expect(page.locator('.blog-content script, .blog-content iframe, .blog-content [onerror]')).toHaveCount(0);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://www.diegui.dev/blog/${articleSlug}`);
        await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
        await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute('content', '2026-12-01T12:00:00.000Z');
        await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://www.diegui.dev/social-card.png');
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
        const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
        const article = schema['@graph'].find(node => node['@type'] === 'BlogPosting');
        expect(article).toMatchObject({ url: `https://www.diegui.dev/blog/${articleSlug}`, headline: await page.locator('article h1').textContent(), datePublished: '2026-12-01T12:00:00.000Z', author: { '@id': 'https://www.diegui.dev/bio#person', name: 'Diego Araneda', url: 'https://www.diegui.dev/bio' } });
        expect(article.image).toBeUndefined();
        await expect(page.locator('article').getByRole('link', { name: 'Diego Araneda' })).toHaveAttribute('href', '/bio');
        expect(schema['@graph'].find(node => node['@type'] === 'BreadcrumbList').itemListElement.map(item => item.position)).toEqual([1, 2, 3]);
        const image = await request.get('/social-card.png');
        expect(image.ok()).toBeTruthy();
        expect(image.headers()['content-type']).toContain('image/png');
        const png = await image.body();
        expect(png.readUInt32BE(16)).toBe(1200);
        expect(png.readUInt32BE(20)).toBe(630);
    } finally { await context.close(); }
});

test('missing article is distinguished from a valid article', async ({ page, context }) => {
    await mockBrowser(context);
    const response = await page.goto('/blog/e2e-missing-article');
    expect(response.status()).toBe(404);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test('English article is server-rendered with reciprocal alternate and true language availability', async ({ browser }) => {
    test.setTimeout(60_000);
    const context = await browser.newContext({ baseURL: origin, javaScriptEnabled: false, locale: 'es-CL' });
    try {
        await mockBrowser(context);
        const page = await context.newPage();
        const base = 'https://www.diegui.dev';
        expect((await page.goto(`/en/blog/${articleSlug}`)).status()).toBe(200);
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        await expect(page.locator('article h1')).toHaveText('E2E test article');
        await expect(page.locator('article .blog-content')).toContainText('Full test content.');
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${base}/en/blog/${articleSlug}`);
        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${base}/en/social-card.png`);
        const card = await context.request.get('/en/social-card.png');
        expect(card.ok()).toBeTruthy();
        expect(card.headers()['content-type']).toContain('image/png');
        const png = await card.body();
        expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
        for (const [lang, path] of [['es', `/blog/${articleSlug}`], ['en', `/en/blog/${articleSlug}`], ['x-default', `/blog/${articleSlug}`]]) await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveAttribute('href', base + path);
        const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
        expect(graph.find(node => node['@type'] === 'BlogPosting')).toMatchObject({ inLanguage: 'en', url: `${base}/en/blog/${articleSlug}`, author: { url: `${base}/en/bio` } });
        await expect(page.locator('article a[href="/en/bio"]')).toBeVisible();
        expect((await page.goto(`/blog/${spanishOnlySlug}`)).status()).toBe(200);
        await expect(page.locator('link[hreflang]')).toHaveCount(0);
        await expect(page.getByRole('link', { name: 'Cambiar idioma' })).toHaveAttribute('href', '/en/blog');
        expect((await page.goto(`/en/blog/${spanishOnlySlug}`)).status()).toBe(404);
        expect((await page.goto(`/en/blog/${englishOnlySlug}`)).status()).toBe(200);
        await expect(page.locator('link[hreflang]')).toHaveCount(0);
        expect((await page.goto(`/blog/${englishOnlySlug}`)).status()).toBe(404);
    } finally { await context.close(); }
});
