import { test, expect } from '@playwright/test';
import { mockBrowser } from './browser-fixtures.mjs';
import { articleSlug } from './data.mjs';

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
    await page.getByRole('button', { name: 'Cambiar idioma' }).click();
    await expect(page.getByRole('heading', { name: 'E2E test article' })).toBeVisible();
    expect(articleRequests).toHaveLength(1);
});

test('missing article is distinguished from a valid article', async ({ page, context }) => {
    await mockBrowser(context);
    const response = await page.goto('/blog/e2e-missing-article');
    expect(response.status()).toBe(404);
});
