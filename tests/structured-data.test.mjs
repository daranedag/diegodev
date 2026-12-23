import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { publicPageGraph, articleGraph, serializeJsonLd, PERSON_ID, WEBSITE_ID } from '../src/lib/structured-data.mjs';
import { PUBLIC_PAGES, PRIVATE_PATHS, SITE_ORIGIN } from '../src/lib/site-policy.mjs';

const nodes = data => data['@graph'];
const find = (data, type) => nodes(data).find(node => node['@type'] === type);
const post = (changes = {}) => ({ slug: 'test', published_at: '2026-12-01T12:00:00Z', cover_image_url: 'https://example.com/cover.jpg', blog_post_translations: [{ title: 'Artículo', excerpt: 'Resumen', content: '<p>Texto</p>' }], ...changes });

test('all public page graphs use canonical stable IDs; private, legal and unknown routes have no graph', () => {
    for (const path of Object.keys(PUBLIC_PAGES)) {
        const data = publicPageGraph(path);
        assert.equal(data['@context'], 'https://schema.org');
        const url = new URL(path, SITE_ORIGIN).href;
        const page = nodes(data).find(node => node['@id'] === `${url}#webpage`);
        assert.equal(page.url, url);
        assert.equal(page.isPartOf['@id'], WEBSITE_ID);
        assert.equal(page.inLanguage, 'es');
    }
    for (const path of [...PRIVATE_PATHS, '/api/health', '/privacidad', '/does-not-exist', '__proto__']) assert.equal(publicPageGraph(path), null);
    const home = publicPageGraph('/', { portrait: '/_next/static/media/portrait.webp' });
    const profile = publicPageGraph('/bio');
    assert.equal(find(home, 'WebSite').publisher['@id'], PERSON_ID);
    assert.equal(find(home, 'Person')['@id'], PERSON_ID);
    assert.equal(find(profile, 'ProfilePage').mainEntity['@id'], PERSON_ID);
    assert.equal(find(profile, 'Person').url, SITE_ORIGIN + '/bio');
    assert.equal(find(home, 'Person').image, SITE_ORIGIN + '/_next/static/media/portrait.webp');
    assert.deepEqual(find(home, 'Person').workLocation, { '@type': 'Place', name: 'Valdivia, Chile' });
    assert.equal(find(home, 'Person').sameAs.length, 4);
    assert.ok(!/birthDate|email|telephone|address/i.test(serializeJsonLd(home)));
});

test('portfolio and games describe existing products without inventing ownership, prices or reviews', () => {
    const items = find(publicPageGraph('/portfolio'), 'CollectionPage').mainEntity.itemListElement.map(entry => entry.item);
    assert.equal(items.length, 6);
    const own = items.find(item => item.name === 'MenuPro');
    assert.equal(own['@type'], 'SoftwareApplication');
    assert.equal(own.creator['@id'], PERSON_ID);
    for (const item of items.filter(item => item !== own)) {
        assert.equal(item['@type'], 'CreativeWork');
        assert.equal(item.creator, undefined);
    }
    for (const path of Object.keys(PUBLIC_PAGES).filter(path => path.startsWith('/games/'))) {
        const app = find(publicPageGraph(path), 'WebApplication');
        assert.equal(app.applicationCategory, 'GameApplication');
        assert.ok(app.name);
        for (const key of ['offers', 'aggregateRating', 'review', 'creator']) assert.equal(app[key], undefined);
    }
});

test('blog lists only visible valid titles and slugs; articles reuse published seed and omit absent facts', () => {
    const blog = publicPageGraph('/blog', { posts: [post(), post({ slug: '../private' }), post({ slug: 'empty', blog_post_translations: [] })] });
    assert.equal(find(blog, 'CollectionPage').mainEntity.numberOfItems, 1);
    assert.equal(find(publicPageGraph('/blog'), 'CollectionPage').mainEntity, undefined);
    const data = articleGraph('test', post());
    const article = find(data, 'BlogPosting');
    assert.equal(article['@id'], SITE_ORIGIN + '/blog/test#article');
    assert.equal(article.author['@id'], PERSON_ID);
    assert.equal(article.author.url, SITE_ORIGIN + '/bio');
    assert.equal(article.datePublished, '2026-12-01T12:00:00.000Z');
    assert.equal(article.image, 'https://example.com/cover.jpg');
    assert.equal(article.dateModified, undefined);
    assert.equal(article.articleBody, undefined);
    assert.deepEqual(find(data, 'BreadcrumbList').itemListElement.map(item => item.position), [1, 2, 3]);
    for (const missing of [null, post({ slug: 'another' }), post({ blog_post_translations: [] }), post({ blog_post_translations: [{ title: 'Missing content' }] })]) assert.equal(articleGraph('test', missing), null);
    const partial = find(articleGraph('test', post({ published_at: 'invalid', cover_image_url: 'javascript:alert(1)' })), 'BlogPosting');
    assert.equal(partial.datePublished, undefined);
    assert.equal(partial.image, undefined);
});

test('hostile dynamic values cannot escape the JSON-LD script element', () => {
    const hostile = '</script><script>alert(1)</script><img src=x onerror=alert(1)>&\u2028\u2029';
    const data = articleGraph('test', post({ blog_post_translations: [{ title: hostile, excerpt: hostile, content: '<p>Text</p>' }] }));
    const serialized = serializeJsonLd(data);
    assert.ok(!/[<>&\u2028\u2029]/.test(serialized));
    assert.deepEqual(JSON.parse(serialized), data);
    const document = new JSDOM(`<script type="application/ld+json">${serialized}</script>`).window.document;
    assert.equal(document.querySelectorAll('script').length, 1);
    assert.equal(document.querySelectorAll('img').length, 0);
    assert.equal(find(JSON.parse(document.querySelector('script').textContent), 'BlogPosting').headline, hostile.trim());
});
