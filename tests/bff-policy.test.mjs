import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateOperation as validate } from '../src/server/data-policy.mjs';
import { PREVIEW_ORIGIN, PRODUCTION_ALIAS, PUBLIC_PAGES, EN_ROUTE_SOURCES, SITE_ORIGIN, previewPageRedirects, productionPageRedirects, safeHttpUrl, validateSocialSignIn } from '../src/lib/site-policy.mjs';
import { validateNeonEnvironment } from '../src/server/neon-environment.mjs';
import { BLOG_PAGE_SIZE, initialBlogOperation, matchingBlogSeed, blogArticleOperation, matchingArticleSeed } from '../src/lib/blog-list.mjs';
import { ENFORCED_CSP, REPORT_ONLY_CSP, securityHeaders, isJsonContentType } from '../src/lib/security-policy.mjs';
import { neon } from '../src/data-client.js';
import { addCardCandidate, illegalCardNames, isCardLegal } from '../backend/lib/card-resolution.mjs';
import { ANALYSIS_CACHE_TTL_MS, getDeckHash, isFreshAnalysis } from '../src/lib/mtg-analysis-cache.mjs';
import { sanitizeArticleSeed } from '../src/server/blog-content.mjs';

test('full blog seed is published-only, bounded to one slug, and reused only for Spanish initial navigation', () => {
    const operation = blogArticleOperation('articulo-e2e');
    const result = validate('blog_posts', operation);
    assert.equal(result.public, true);
    assert.equal(result.params.get('status'), 'eq.published');
    assert.equal(result.params.get('slug'), 'eq.articulo-e2e');
    assert.equal(result.single, 'single');
    assert.throws(() => validate('blog_posts', { ...operation, single: undefined }));
    assert.throws(() => validate('blog_posts', { ...operation, filters: operation.filters.slice(1) }));
    const seed = { slug: 'articulo-e2e', blog_post_translations: [{ content: '<p>Texto</p>' }] };
    assert.equal(matchingArticleSeed(seed, seed.slug, 'es-CL', 0), seed);
    assert.equal(matchingArticleSeed(seed, seed.slug, 'en', 0), null);
    assert.equal(matchingArticleSeed(seed, seed.slug, 'es', 1), null);
    assert.equal(matchingArticleSeed(seed, 'otro', 'es', 0), null);
});

test('SSR blog seed strips executable HTML and restricts embeds, preserving article semantics', () => {
    const hostile = '<h2>Sección</h2><p>Texto <strong>original</strong></p><ul><li>Lista</li></ul><pre><code>const a = 1;</code></pre>'
        + '<img src="/favicon.png" alt="Imagen" width="40" height="50" onerror="alert(1)"><img src="/other.png">'
        + '<a href="javascript:alert(1)" onclick="alert(1)">enlace</a><a href="https://example.com" target="_blank">válido</a>'
        + '<script>alert(1)</script><form><input autofocus onfocus="alert(1)"></form><svg onload="alert(1)"></svg>'
        + '<iframe src="https://example.invalid/video"></iframe><iframe src="https://www.youtube.com.evil.invalid/video"></iframe>'
        + '<iframe src="https://a:b@www.youtube.com/video"></iframe><iframe src="https://www.youtube.com:444/video"></iframe>'
        + '<iframe src="https://www.youtube.com/embed/example" srcdoc="&lt;script&gt;alert(1)&lt;/script&gt;"></iframe>'
        + '<iframe src="https://player.vimeo.com/video/1"></iframe>';
    const original = { slug: 'test', blog_post_translations: [{ title: 'Título', content: hostile }] };
    const safe = sanitizeArticleSeed(original);
    assert.equal(original.blog_post_translations[0].content, hostile);
    const html = safe.blog_post_translations[0].content;
    for (const preserved of ['<h2>Sección</h2>', '<strong>original</strong>', '<ul><li>Lista</li></ul>', '<pre><code>const a = 1;</code></pre>', 'width="40"', 'height="50"', 'alt="Imagen"', 'loading="lazy"', 'decoding="async"', 'rel="noopener noreferrer"', 'https://www.youtube.com/embed/example', 'https://player.vimeo.com/video/1', 'sandbox="allow-scripts allow-same-origin allow-presentation"']) assert.ok(html.includes(preserved), preserved);
    for (const forbidden of ['<script', 'onerror=', 'onclick=', 'onload=', 'onfocus=', 'javascript:', 'srcdoc=', '<form', '<svg', 'example.invalid', 'evil.invalid', 'a:b@', ':444']) assert.ok(!html.includes(forbidden), forbidden);
    assert.equal((html.match(/<iframe\b/g) || []).length, 2);
    assert.equal(sanitizeArticleSeed(null), null);
    assert.equal(sanitizeArticleSeed({blog_post_translations:[{content:null}]}).blog_post_translations[0].content, '');
});

test('session restoration reads the SDK-backed same-origin endpoint without exposing or retaining tokens', async t => {
    const mock = t.mock.method(globalThis, 'fetch', async (url, options) => {
        assert.equal(url, '/api/auth/get-session');
        assert.equal(options.credentials, 'same-origin');
        assert.equal(options.cache, 'no-store');
        return Response.json({ user: { id: 'user-id', email: 'test@example.invalid' }, session: { token: 'synthetic' } });
    });
    assert.deepEqual(await neon.auth.getSession(), { data: { user: { id: 'user-id' } }, error: null });
    mock.mock.mockImplementation(async () => Response.json(null));
    assert.deepEqual(await neon.auth.getSession(), { data: null, error: null });
    mock.mock.mockImplementation(async () => Response.json({ error: { message: 'Unavailable' } }, { status: 503 }));
    assert.equal((await neon.auth.getSession()).error.message, 'Unavailable');
});

test('Starscape Cleric resolves to the legal card, not its same-name Offspring token, in either row order', () => {
    const card = { oracle_id: '8d72ddb3-ef6e-4847-b6d4-5d85b1dd5802', name: 'Starscape Cleric', type_line: 'Creature — Bat Cleric' };
    const token = { oracle_id: '7bdb02d9-20e2-40a9-a895-f1da83d739f4', name: 'Starscape Cleric', type_line: 'Token Creature — Bat Cleric' };
    for (const ordered of [[card, token], [token, card]]) {
        const legalIds = new Set([card.oracle_id]);
        const resolved = new Map();
        ordered.forEach(record => addCardCandidate(resolved, record, legalIds, 'standard'));
        assert.equal(resolved.size, 1);
        assert.equal(resolved.get('starscape cleric'), card);
        assert.deepEqual(illegalCardNames(resolved.values(), legalIds, 'standard'), []);
        assert.equal(isCardLegal(resolved.get('starscape cleric'), legalIds, 'standard'), true);

        const pauper = new Map();
        ordered.forEach(record => addCardCandidate(pauper, record, new Set(), 'pauper'));
        assert.equal(pauper.get('starscape cleric'), card);
        assert.deepEqual(illegalCardNames(pauper.values(), new Set(), 'pauper'), ['Starscape Cleric']);
    }
    assert.equal(isCardLegal(token, new Set([token.oracle_id]), 'standard'), false);
});

test('MTG card resolution retains Scryfall legality and rejects token-only cards', () => {
    const legal = { oracle_id: 'real', name: 'Example', type_line: 'Creature', legalities: { standard: 'legal' } };
    const token = { oracle_id: 'token', name: 'Example', type_line: 'Token Creature' };
    const resolved = new Map();
    addCardCandidate(resolved, token, new Set(), 'standard');
    assert.deepEqual(illegalCardNames(resolved.values(), new Set(), 'standard'), ['Example']);
    addCardCandidate(resolved, legal, new Set(), 'standard');
    assert.deepEqual(illegalCardNames(resolved.values(), new Set(), 'standard'), []);
});

test('MTG analysis invalidates the previous cache version and expires results after six hours', async () => {
    const legacy = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mtg-agent-v3-market-tooltips\nstandard\n4 Starscape Cleric'))).toString('hex');
    const current = await getDeckHash('4 Starscape Cleric', 'standard');
    assert.notEqual(current, legacy);
    assert.equal(await getDeckHash('  4   Starscape Cleric\n', 'standard'), current);
    assert.notEqual(await getDeckHash('4 Starscape Cleric', 'pauper'), current);
    const now = Date.parse('2026-12-21T23:00:00Z');
    assert.equal(isFreshAnalysis(new Date(now - ANALYSIS_CACHE_TTL_MS + 1).toISOString(), now), true);
    assert.equal(isFreshAnalysis(new Date(now - ANALYSIS_CACHE_TTL_MS).toISOString(), now), false);
    assert.equal(isFreshAnalysis(null, now), false);
});

test('MTG analysis uses the same-origin BFF and session cookies', async t => {
    const payload = { raw_decklist: '60 Mountain', format_slug: 'standard', deck_name: null };
    const result = { data_available: true };
    const fetchMock = t.mock.method(globalThis, 'fetch', async (url, options) => {
        assert.equal(url, '/api/mtg/analyze');
        assert.equal(options.credentials, 'same-origin');
        assert.equal(options.method, 'POST');
        assert.equal(options.headers.Authorization, undefined);
        assert.deepEqual(JSON.parse(options.body), payload);
        return Response.json(result);
    });
    assert.deepEqual(await neon.analyzeDeck(payload), result);
    assert.equal(fetchMock.mock.callCount(), 1);
});

test('strict CSP candidate is observational and never replaces current enforcement', () => {
    for (const env of [{ NODE_ENV: 'production', VERCEL_ENV: 'production' }, { NODE_ENV: 'production', VERCEL_ENV: 'preview' }]) {
        const headers = securityHeaders(env);
        assert.equal(headers.find(h => h.key === 'Content-Security-Policy').value, ENFORCED_CSP);
        assert.equal(headers.find(h => h.key === 'Content-Security-Policy-Report-Only').value, REPORT_ONLY_CSP);
        assert.ok(REPORT_ONLY_CSP.includes("script-src 'self'"));
        assert.ok(REPORT_ONLY_CSP.includes('frame-src https://www.youtube.com https://youtube.com https://player.vimeo.com'));
        assert.ok(!REPORT_ONLY_CSP.includes('report-uri') && !REPORT_ONLY_CSP.includes('report-to'));
        assert.equal(headers.find(h => h.key === 'X-Frame-Options').value, 'DENY');
    }
    assert.ok(!securityHeaders({ NODE_ENV: 'development' }).some(h => h.key.endsWith('Report-Only')));
});

test('BFF requires the actual JSON media type, accepting optional charset', () => {
    for (const value of ['application/json', 'application/json; charset=utf-8', 'Application/JSON; charset=UTF-8']) assert.ok(isJsonContentType(value));
    for (const value of [null, '', 'application/jsonp', 'application/json-extra', 'text/plain', 'application/x-www-form-urlencoded']) assert.equal(isJsonContentType(value), false);
});

const neonEnv = (branch, vercelEnv) => {
    const endpoint = branch === 'production' ? 'ep-gentle-dust-b6l5zsae' : 'ep-crimson-wave-b6nx0i2s';
    const authUrl = `https://${endpoint}.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth`;
    return {
        ...(vercelEnv ? { VERCEL: '1', VERCEL_ENV: vercelEnv } : {}),
        NEON_BRANCH: branch,
        NEON_AUTH_BASE_URL: authUrl,
        NEON_AUTH_JWKS_URL: `${authUrl}/.well-known/jwks.json`,
        NEON_DATA_API_URL: `https://${endpoint}.apirest.c-2.sa-east-1.aws.neon.tech/neondb/rest/v1`,
        NEON_AUTH_COOKIE_SECRET: 'test-only-secret-not-for-deployment-12345678',
    };
};

test('Neon requires matching branch and service endpoints for each environment', () => {
    const preview = neonEnv('preview', 'preview');
    const prod = neonEnv('production', 'production');
    assert.equal(validateNeonEnvironment(preview).authUrl, preview.NEON_AUTH_BASE_URL);
    assert.equal(validateNeonEnvironment(prod).dataUrl, prod.NEON_DATA_API_URL);
    assert.doesNotThrow(() => validateNeonEnvironment(neonEnv('preview')));
    assert.doesNotThrow(() => validateNeonEnvironment(neonEnv('preview', 'development')));
    for (const invalid of [
        neonEnv('production'), neonEnv('production', 'preview'), neonEnv('preview', 'production'),
        neonEnv('preview', 'unknown'), { ...prod, VERCEL: undefined },
        { ...preview, NEON_AUTH_BASE_URL: prod.NEON_AUTH_BASE_URL },
        { ...preview, NEON_DATA_API_URL: prod.NEON_DATA_API_URL },
        { ...preview, NEON_AUTH_JWKS_URL: prod.NEON_AUTH_JWKS_URL },
        { ...prod, NEON_DATA_API_URL: preview.NEON_DATA_API_URL },
        { ...prod, NEON_AUTH_COOKIE_SECRET: 'short' },
    ]) assert.throws(() => validateNeonEnvironment(invalid));
});

test('unique Vercel Preview hosts redirect pages to the trusted branch alias only', () => {
    const host = 'diegodev-pk9wzdg60-diego-aranedas-projects.vercel.app';
    const env = { VERCEL: '1', VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'preview', NEON_BRANCH: 'preview', VERCEL_URL: host };
    const rules = previewPageRedirects(env);
    assert.equal(rules.find(rule => rule.source === '/').destination, PREVIEW_ORIGIN + '/');
    assert.equal(rules.find(rule => rule.source === '/kanban').destination, PREVIEW_ORIGIN + '/kanban');
    assert.equal(rules.find(rule => rule.source === '/blog/:slug').destination, PREVIEW_ORIGIN + '/blog/:slug');
    for (const rule of rules) {
        assert.equal(rule.permanent, false);
        assert.equal(rule.has[0].type, 'host');
        const pattern = new RegExp(`^${rule.has[0].value}$`);
        assert.ok(pattern.test(host));
        assert.equal(pattern.test(new URL(PREVIEW_ORIGIN).hostname), false);
        assert.equal(pattern.test('diegodev-pk9wzdg60-diego-aranedas-projectsXvercelYapp'), false);
        assert.ok(!rule.source.startsWith('/api') && !rule.source.startsWith('/_next'));
    }
    for (const invalid of [
        { ...env, VERCEL: undefined }, { ...env, VERCEL_ENV: 'production' },
        { ...env, VERCEL_GIT_COMMIT_REF: 'other' }, { ...env, NEON_BRANCH: 'production' },
        { ...env, VERCEL_URL: new URL(PREVIEW_ORIGIN).hostname }, { ...env, VERCEL_URL: 'www.diegui.dev' },
        { ...env, VERCEL_URL: 'unrelated.vercel.app' }, { ...env, VERCEL_URL: undefined },
    ]) assert.deepEqual(previewPageRedirects(invalid), []);
});
const id = '12345678-1234-1234-1234-123456789abc';
test('production alias redirects only public pages and discovery endpoints to the canonical origin', () => {
    const env = { VERCEL: '1', VERCEL_ENV: 'production', NEON_BRANCH: 'production', SITE_INDEXABLE: 'true' };
    const sources = [...Object.keys(PUBLIC_PAGES), '/blog/:slug', ...EN_ROUTE_SOURCES, '/privacidad', '/condiciones-del-servicio', '/eliminacion-de-datos', '/robots.txt', '/sitemap.xml'];
    const redirects = productionPageRedirects(env);
    assert.deepEqual(redirects.map(rule => rule.source), sources);
    for (const rule of redirects) {
        assert.equal(rule.destination, SITE_ORIGIN + rule.source);
        assert.equal(rule.permanent, true);
        assert.equal(rule.has[0].type, 'host');
        const pattern = new RegExp(`^${rule.has[0].value}$`);
        assert.ok(pattern.test(PRODUCTION_ALIAS));
        for (const host of [new URL(SITE_ORIGIN).hostname, new URL(PREVIEW_ORIGIN).hostname, 'diegui.dev', 'diegodev-phiXvercelYapp']) assert.ok(!pattern.test(host));
    }
    for (const invalid of [{ ...env, SITE_INDEXABLE: 'false' }, { ...env, NEON_BRANCH: 'preview' }, { ...env, VERCEL_ENV: 'preview' }, { ...env, VERCEL: undefined }]) {
        assert.deepEqual(productionPageRedirects(invalid), []);
    }
});
const eq = (field, value) => ({ op: 'eq', field, value });
const blogFields = 'id,slug,cover_image_url,published_at,views_count,reading_time_minutes,blog_post_translations!inner(title,excerpt,content,meta_description)';
test('blog is public but always published and language-scoped', () => {
    const q = validate('blog_posts', {op:'select',select:blogFields,filters:[eq('blog_post_translations.language_code','es')]});
    assert.equal(q.public,true);
    assert.equal(q.params.get('status'),'eq.published');
    assert.throws(() => validate('blog_posts',{op:'select',select:blogFields,filters:[eq('status','draft'),eq('blog_post_translations.language_code','es')]}));
    assert.throws(() => validate('blog_posts',{op:'select',select:'*'}));
});

test('SSR blog uses the public published-only list with bounded pagination and exact count', () => {
    for (const language of ['es', 'en']) {
        const query = validate('blog_posts', initialBlogOperation(language));
        assert.equal(query.public, true);
        assert.equal(query.method, 'GET');
        assert.equal(query.params.get('status'), 'eq.published');
        assert.equal(query.params.get('blog_post_translations.language_code'), `eq.${language}`);
        assert.equal(query.params.get('offset'), '0');
        assert.equal(query.params.get('limit'), String(BLOG_PAGE_SIZE));
        assert.equal(query.params.get('order'), 'published_at.desc');
        assert.equal(query.count, true);
        assert.ok(!query.params.get('select').includes(',content'));
    }
});

test('SSR blog snapshot is reused only for the matching language, first page and no retry', () => {
    const initial = { language: 'es', posts: [], totalPages: 0 };
    assert.equal(matchingBlogSeed(initial, 'es', 0, 0), initial);
    assert.equal(matchingBlogSeed(initial, 'es-CL', 0, 0), initial);
    assert.equal(matchingBlogSeed(initial, 'en', 0, 0), null);
    assert.equal(matchingBlogSeed(initial, 'es', 1, 0), null);
    assert.equal(matchingBlogSeed(initial, 'es', 0, 1), null);
    assert.equal(matchingBlogSeed(null, 'es', 0, 0), null);
});
test('private reads use approved projections and filters', () => {
    const q = validate('kanban_cards',{op:'select',select:'id, title, position',filters:[{op:'in',field:'column_id',value:[id]}]});
    assert.equal(q.public,false);
    assert.equal(q.params.get('column_id'),`in.(${id})`);
    assert.throws(() => validate('kanban_cards',{op:'select',select:'*,auth.users(*)'}));
    assert.throws(() => validate('places',{op:'select',filters:[eq('id','x,or(true)')]}));
});
test('owner is assigned by server; no browser ownership changes', () => {
    const q = validate('kanban_boards',{op:'insert',payload:[{user_id:id,title:'Preview',color:'#7c3aed'}]});
    assert.equal(q.owner,true);
    assert.deepEqual(q.payload,{title:'Preview',color:'#7c3aed'});
    assert.throws(() => validate('kanban_boards',{op:'update',payload:{user_id:id},filters:[eq('id',id)]}));
});
test('mutations must target one exact record', () => {
    assert.throws(() => validate('kanban_boards',{op:'delete'}));
    assert.throws(() => validate('places',{op:'update',payload:{name:'Test'},filters:[eq('id','*')]}));
    assert.equal(validate('places',{op:'delete',filters:[eq('id',id)]}).method,'DELETE');
});
test('RPC, tables and operations are explicitly allowlisted', () => {
    for (const resource of ['auth.users','mtg_cards','mtg_consume_analysis_quota','__proto__','constructor']) assert.throws(() => validate(resource,{op:'select'}));
    assert.throws(() => validate('blog_posts',{op:'delete',filters:[eq('id',id)]}));
    assert.throws(() => validate('ensure_app_user',{op:'rpc',payload:{user_id:id}}));
    assert.equal(validate('kanban_reorder_cards',{op:'rpc',payload:{p_updates:[{id,column_id:id,position:0}]}}).public,false);
    assert.throws(() => validate('kanban_reorder_cards',{op:'rpc',payload:{p_updates:[{id,column_id:id,position:-1}]}}));
});
test('MTG result accepts numeric tier, history relation, and bounded paging', () => {
    const q = validate('mtg_analysis_runs',{op:'insert',payload:{deck_id:null,format_slug:'standard',status:'completed',tier_detected:2,confidence_score:0.5,strengths:['a'],weaknesses:['b'],analysis_data:{result:1},deck_hash:'a'.repeat(64)}});
    assert.equal(q.payload.tier_detected,2);
    assert.equal(validate('mtg_analysis_runs',{op:'select',select:'id,mtg_user_decks(name)',limit:12}).params.get('limit'),'12');
    assert.throws(() => validate('mtg_analysis_runs',{op:'select',limit:10001}));
});

test('saved URLs accept only HTTP(S) without embedded credentials', () => {
    for (const url of ['javascript:alert(1)', 'data:text/html,<b>test</b>', '//example.org', 'https://user:password@example.org']) {
        assert.equal(safeHttpUrl(url), null);
        assert.throws(() => validate('places',{op:'update',payload:{website:url},filters:[eq('id',id)]}));
    }
    assert.equal(validate('places',{op:'update',payload:{website:'https://example.org',google_maps_url:null},filters:[eq('id',id)]}).payload.website, 'https://example.org');
});

test('Google OAuth is bounded to the application origin', () => {
    const origin = 'https://preview.example.org';
    assert.ok(validateSocialSignIn({provider:'google',callbackURL:origin+'/kanban'},origin));
    assert.ok(validateSocialSignIn({provider:'google',callbackURL:'/kanban'},origin));
    for (const body of [
        {provider:'github'}, {provider:'google',idToken:{}},
        {provider:'google',callbackURL:'https://other.example.org'},
        {provider:'google',callbackURL:'//other.example.org'},
        {provider:'google',errorCallbackURL:'https://other.example.org'},
        {provider:'google',newUserCallbackURL:'javascript:alert(1)'},
    ]) assert.equal(validateSocialSignIn(body,origin), false);
});

test('unpaginated public blog reads are bounded', () => {
    const q = validate('blog_posts', {op:'select',select:blogFields,filters:[eq('blog_post_translations.language_code','es')]});
    assert.equal(q.params.get('limit'), '100');
});
