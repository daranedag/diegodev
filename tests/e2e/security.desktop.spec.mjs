import { test, expect } from '@playwright/test';
import { mockBrowser } from './browser-fixtures.mjs';
import { origin } from './data.mjs';

test('private pages redirect anonymous users on the real Next.js server', async ({ request }) => {
    for (const path of ['/kanban', '/places', '/mtg']) {
        const response = await request.get(path, { maxRedirects: 0 });
        expect([302, 303, 307, 308]).toContain(response.status());
        expect(new URL(response.headers().location, origin).pathname).toBe('/');
    }
});

test('real BFF rejects cross-origin operations and anonymous analysis', async ({ request }) => {
    const payload = { raw_decklist: '4 Starscape Cleric', format_slug: 'standard' };
    const crossOrigin = await request.post('/api/mtg/analyze', { headers: { Origin: 'https://example.invalid' }, data: payload });
    expect(crossOrigin.status()).toBe(403);
    const anonymous = await request.post('/api/mtg/analyze', { headers: { Origin: origin }, data: payload });
    expect(anonymous.status()).toBe(401);
});

test('Google sign-in button sends same-origin callback, without contacting Google', async ({ page, context }) => {
    await mockBrowser(context);
    let sessionReads = 0;
    page.on('request', req => { if (req.url().endsWith('/api/auth/get-session')) sessionReads += 1; });
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeVisible();
    expect(sessionReads).toBe(1);
    await page.evaluate(async () => {
        for (let i = 0; i < 5; i += 1) window.dispatchEvent(new Event('focus'));
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    expect(sessionReads).toBe(1);
    const requestPromise = page.waitForRequest(req => req.url().endsWith('/api/auth/sign-in/social') && req.method() === 'POST');
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    const payload = (await requestPromise).postDataJSON();
    expect(payload.provider).toBe('google');
    expect(payload.callbackURL).toBe(`${origin}/kanban`);
});
