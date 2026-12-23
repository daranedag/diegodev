// Loaded exclusively by Playwright's separate local Next.js process. Never
// import this module from application code or enable it on a deployment.
import { randomBytes } from 'node:crypto';
import { publishedArticles, authCookie, origin, sessionFixture, testToken } from './data.mjs';

if (process.env.DIEGUI_E2E_SERVER !== '1' || process.env.PLAYWRIGHT_TEST !== '1' || process.env.VERCEL_ENV === 'production') throw new Error('E2E upstream fixture may only run in the Playwright server');

// Keep the real branch validation in place, but intercept every external
// request before it reaches a network. The cookie secret is disposable.
const auth = 'https://ep-crimson-wave-b6nx0i2s.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth';
const data = 'https://ep-crimson-wave-b6nx0i2s.apirest.c-2.sa-east-1.aws.neon.tech/neondb/rest/v1';
Object.assign(process.env, { VERCEL: '1', VERCEL_ENV: 'preview', NEON_BRANCH: 'preview', NEON_AUTH_BASE_URL: auth, NEON_DATA_API_URL: data, NEON_AUTH_JWKS_URL: `${auth}/.well-known/jwks.json`, NEON_AUTH_COOKIE_SECRET: randomBytes(32).toString('hex'), SITE_INDEXABLE: 'false' });

const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    if (url.origin === origin || url.origin === 'http://127.0.0.1:4317') return originalFetch(input, init);
    if (request.method === 'GET' && request.url === `${auth}/token/anonymous`) return Response.json({ token: 'e2e-anonymous-token' });
    if (request.method === 'GET' && url.href.split('?')[0] === `${auth}/get-session`) {
        return Response.json(request.headers.get('cookie')?.split(';').some(cookie => cookie.trim() === `${authCookie}=${testToken}`) ? sessionFixture() : null);
    }
    if (request.method === 'GET' && url.href.split('?')[0] === `${data}/blog_posts`) {
        if (url.searchParams.get('status') !== 'eq.published') return Response.json({ error: 'Published filter required' }, { status: 400 });
        const slug = url.searchParams.get('slug');
        const lang = url.searchParams.get('blog_post_translations.language_code') === 'eq.en' ? 'en' : 'es';
        const posts = publishedArticles(lang, url.searchParams.get('select')?.includes('content'), slug?.slice(3));
        return Response.json(posts, { headers: { 'content-range': posts.length ? `0-${posts.length - 1}/${posts.length}` : '*/0' } });
    }
    // No passthrough, even for an unexpected test request or a write operation.
    throw new Error('E2E server blocked unmocked outbound fetch');
};
