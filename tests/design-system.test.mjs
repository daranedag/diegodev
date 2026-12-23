import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isIndexable, PUBLIC_PAGES, PRIVATE_PATHS, SITE_ORIGIN, blogPath } from '../src/lib/site-policy.mjs';
import { shouldHandleGameKey } from '../src/lib/game-keyboard.mjs';
import { readFileSync } from 'node:fs';
import { getProjects, filterProjects } from '../src/data/projects.js';
import { blogCoverAttempt, blogCoverProps, isBlogImageKitCover } from '../src/lib/blog-cover.mjs';

const css = readFileSync(new URL('../src/styles/design-system.css', import.meta.url), 'utf8');
const palette = selector => Object.fromEntries([...css.match(new RegExp(selector + '\\s*\\{([^}]+)\\}'))[1].matchAll(/--ds-([\w-]+):\s*(\d+ \d+ \d+);/g)].map(([, key, value]) => [key, value.split(' ').map(Number)]));
const light = palette(':root');
const dark = {...light, ...palette(':root\\.dark')};
test('canonical URLs follow the verified www production domain', () => {
    assert.equal(SITE_ORIGIN, 'https://www.diegui.dev');
    for (const path of ['privacidad', 'condiciones-del-servicio', 'eliminacion-de-datos']) {
        const html = readFileSync(new URL(`../public/${path}/index.html`, import.meta.url), 'utf8');
        assert.ok(html.includes(`rel="canonical" href="${SITE_ORIGIN}/${path}"`));
    }
});
test('public legal pages cover Google sign-in and the Instagram integration', () => {
    const paths = ['privacidad', 'condiciones-del-servicio', 'eliminacion-de-datos'];
    for (const path of paths) {
        const html = readFileSync(new URL(`../public/${path}/index.html`, import.meta.url), 'utf8');
        assert.match(html, /Google/);
        assert.match(html, /Neon\s+Auth/);
        assert.match(html, /Diegui\s+Dev\s+Profile\s+Display/);
        assert.match(html, /daranedag@gmail\.com/);
        assert.ok(!html.includes('\uFFFD'), `${path}: invalid UTF-8`);
        for (const target of [...html.matchAll(/href="#([^"]+)"/g)].map(match => match[1])) {
            assert.ok(html.includes(`id="${target}"`), `${path}: missing anchor ${target}`);
        }
        for (const other of paths.filter(value => value !== path)) {
            assert.ok(html.includes(`href="/${other}/"`), `${path}: missing link to ${other}`);
        }
    }
    const privacy = readFileSync(new URL('../public/privacidad/index.html', import.meta.url), 'utf8');
    assert.match(privacy, /developers\.google\.com\/terms\/api-services-user-data-policy/);
    const deletion = readFileSync(new URL('../public/eliminacion-de-datos/index.html', import.meta.url), 'utf8');
    assert.match(deletion, /myaccount\.google\.com\/connections/);
    assert.match(deletion, /mailto:daranedag@gmail\.com\?subject=Solicitud%20de%20eliminaci%C3%B3n%20de%20cuenta/);
    const footer = readFileSync(new URL('../src/components/Footer.jsx', import.meta.url), 'utf8');
    assert.match(footer, /\['\/privacidad','privacy'\]/);
});
const luminance = color => color.map(n => n / 255).map(n => n <= 0.04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4).reduce((s, n, i) => s + n * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);
for (const [theme, colors] of [['light', light], ['dark', dark]]) {
    test(`${theme}: accessible text and status colors`, () => {
        for (const [fg, bg] of [
            ['ink','canvas'], ['ink','panel'], ['muted','canvas'], ['muted','panel'],
            ['brand','canvas'], ['brand','panel'], ['brand','brand-soft'],
            ['on-solid','solid'], ['on-solid','solid-hover'],
            ['success','success-soft'], ['warning','warning-soft'], ['danger','danger-soft'], ['info','info-soft']
        ]) assert.ok(contrast(colors[fg], colors[bg]) >= 4.5, `${fg}/${bg}: ${contrast(colors[fg], colors[bg]).toFixed(2)}`);
    });
    test(`${theme}: visible focus and input boundaries`, () => {
        for (const fg of ['focus','control-line']) for (const bg of ['canvas','panel']) {
            assert.ok(contrast(colors[fg], colors[bg]) >= 3, `${fg}/${bg}: ${contrast(colors[fg], colors[bg]).toFixed(2)}`);
        }
    });
}
test('shared control minimum and reduced motion', () => {
    assert.match(css, /--ds-control-size:\s*44px/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});

test('Blog uses bounded responsive ImageKit variants without browser credentials', () => {
    const original = 'https://ik.imagekit.io/daranedag/perfil2.jpg?updatedAt=1761438263597';
    const cover = blogCoverProps(original, { featured: true });
    assert.equal(cover.crossOrigin, 'anonymous');
    assert.equal(new URL(cover.src).searchParams.get('updatedAt'), '1761438263597');
    assert.equal(new URL(cover.src).searchParams.get('tr'), 'w-768,q-80');
    for (const width of [480, 768, 1200]) {
        const candidate = cover.srcSet.split(', ').find(item => item.endsWith(` ${width}w`));
        assert.ok(candidate);
        assert.equal(new URL(candidate.split(' ')[0]).searchParams.get('tr'), `w-${width},q-80`);
    }
    assert.notEqual(cover.sizes, blogCoverProps(original).sizes);
    assert.notEqual(cover.sizes, blogCoverProps(original, { detail: true }).sizes);
    assert.deepEqual(blogCoverAttempt(original, 0, { featured: true }), cover);
    assert.deepEqual(blogCoverAttempt(original, 1), { src: original, crossOrigin: 'anonymous' });
    assert.deepEqual(blogCoverAttempt(original, 2), { src: original });
    assert.equal(blogCoverAttempt(original, 3), null);
    for (const url of [
        'https://example.com/image.jpg', 'https://ik.imagekit.io/other/image.jpg',
        'https://ik.imagekit.io.evil.example/daranedag/image.jpg',
        'https://ik.imagekit.io/daranedag/image.png?ik-s=test',
        'https://ik.imagekit.io/daranedag/tr:w-400/image.jpg',
        'https://ik.imagekit.io/daranedag/image.svg', '/local/image.jpg',
    ]) {
        assert.equal(isBlogImageKitCover(url), false);
        assert.deepEqual(blogCoverProps(url), { src: url });
        assert.equal(blogCoverAttempt(url, 1), null);
    }
});

test('responsive home image variants are WebP and smaller than their originals', () => {
    const images = [
        ['assets/img/perfilNuevo-web.jpg', ['assets/img/perfilNuevo-360.webp', 'assets/img/perfilNuevo-670.webp']],
        ['assets/img/logoBlanco.png', ['assets/img/logoBlanco-ui.webp']],
        ['assets/img/logoNegro.png', ['assets/img/logoNegro-ui.webp']],
        ['assets/img/biblebff-web.jpg', ['assets/img/biblebff-card-480.webp', 'assets/img/biblebff-card-800.webp']],
        ['assets/img/chilcos-web.jpg', ['assets/img/chilcos-card.webp']],
        ['assets/img/ideaGarden-web.jpg', ['assets/img/ideaGarden-card.webp']],
        ['assets/img/biblebff-web.jpg', ['assets/img/biblebff-detail.webp']],
        ['assets/img/chilcos-web.jpg', ['assets/img/chilcos-detail.webp']],
        ['assets/img/ideaGarden-web.jpg', ['assets/img/ideaGarden-detail.webp']],
        ['public/previews/simbionte-joyas.jpg', ['public/previews/simbionte-joyas-640.webp', 'public/previews/simbionte-joyas-960.webp']],
    ];
    for (const [original, variants] of images) {
        const originalSize = readFileSync(new URL(`../${original}`, import.meta.url)).length;
        for (const variant of variants) {
            const image = readFileSync(new URL(`../${variant}`, import.meta.url));
            assert.equal(image.toString('ascii', 0, 4), 'RIFF', variant);
            assert.equal(image.toString('ascii', 8, 12), 'WEBP', variant);
            assert.ok(image.length < originalSize, variant);
        }
    }
});

for (const language of ['es', 'en']) {
    test(`home: complete project data and translated navigation (${language})`, () => {
        const locale = JSON.parse(readFileSync(new URL(`../src/locales/${language}.json`, import.meta.url), 'utf8'));
        const t = key => key.split('.').reduce((value, part) => value?.[part], locale);
        const projects = getProjects(t);
        assert.equal(projects.length, new Set(projects.map(project => project.id)).size);
        assert.equal(projects.filter(project => project.milestone).length, 1);
        for (const project of projects) {
            assert.ok(project.title && project.description && project.detailedDescription);
            assert.equal(new URL(project.productionLink).protocol, 'https:');
            assert.ok(Array.isArray(project.technologies));
        }
        for (const key of [
            'hero.role', 'hero.projects', 'hero.connect', 'hero.viewCV', 'hero.experience',
            'home.aboutTitle', 'home.readBio', 'work.title', 'work.visitWebsite',
            'work.visitProject', 'work.technologies', 'connect.email', 'connect.openSocial',
        ]) assert.ok(typeof t(key) === 'string' && t(key).trim(), key);
        assert.ok(t('work.visitProject').includes('{{title}}'));
        assert.ok(t('connect.openSocial').includes('{{name}}'));
    });
    test(`navigation, portfolio filters and CV translations (${language})`, () => {
        const locale = JSON.parse(readFileSync(new URL(`../src/locales/${language}.json`, import.meta.url), 'utf8'));
        const t = key => key.split('.').reduce((value, part) => value?.[part], locale);
        const projects = getProjects(t);
        assert.deepEqual(filterProjects(projects, 'all'), projects);
        const frontend = filterProjects(projects, 'frontend');
        const fullstack = filterProjects(projects, 'fullstack');
        assert.equal(frontend.length + fullstack.length, projects.length);
        assert.ok(frontend.length > 0 && frontend.every(project => project.type === 'frontend'));
        assert.ok(fullstack.some(project => project.milestone));
        for (const key of [
            'header.home', 'header.homeLabel', 'header.skipContent', 'header.tools', 'header.kanban',
            'footer.navigation', 'footer.social', 'portfolio.filterLabel', 'portfolio.types.all',
            'portfolio.types.frontend', 'portfolio.types.fullstack', 'portfolio.details',
            'portfolio.detailsOf', 'portfolio.closeDetails', 'portfolio.results_one', 'portfolio.results_other',
            'bio.onPage', 'cv.onPage', 'cv.intro', 'cv.downloadPDF', 'cv.generating',
            'cv.popupBlocked', 'cv.pdfError', 'cv.skillGroups.frontend', 'cv.skillGroups.backend', 'cv.skillGroups.tools',
        ]) assert.ok(typeof t(key) === 'string' && t(key).trim(), key);
        for (const job of Object.values(locale.cv.experience)) {
            const details = Array.isArray(job.details) ? job.details : [job.details];
            assert.ok(job.position && job.company && job.period);
            assert.ok(details.length && details.every(detail => typeof detail === 'string' && detail.trim()));
        }
    });
}

test('CV university dates match in Spanish and English', () => {
    const period = language => JSON.parse(readFileSync(new URL(`../src/locales/${language}.json`, import.meta.url), 'utf8')).cv.education.university.period;
    assert.equal(period('es'), '2007 - 2015');
    assert.equal(period('en'), period('es'));
});

test('blog and private tool translations remain consistent', () => {
    const load = language => JSON.parse(readFileSync(new URL(`../src/locales/${language}.json`, import.meta.url), 'utf8'));
    const es = load('es');
    const en = load('en');
    const flatten = (object, prefix = '') => Object.entries(object).flatMap(([key, value]) => {
        const path = prefix ? `${prefix}.${key}` : key;
        return typeof value === 'object' && value !== null ? flatten(value, path) : [path];
    }).sort();
    for (const section of ['blog', 'kanban', 'places']) {
        assert.deepEqual(flatten(es[section]), flatten(en[section]), section);
        for (const language of [es, en]) {
            for (const key of flatten(language[section])) {
                const value = key.split('.').reduce((current, part) => current[part], language[section]);
                assert.ok(typeof value === 'string' && value.trim(), `${section}.${key}`);
            }
        }
    }
    for (const language of [es, en]) {
        assert.ok(language.blog.page.includes('{{page}}') && language.blog.page.includes('{{total}}'));
        assert.ok(language.kanban.confirmCard.includes('{{name}}'));
        assert.ok(language.places.deletePlaceConfirm.includes('{{name}}'));
    }
});

test('SEO never indexes preview or an unapproved production deployment', () => {
    const production = { SITE_INDEXABLE: 'true', VERCEL_ENV: 'production', NEON_BRANCH: 'production' };
    assert.equal(isIndexable(production), true);
    assert.equal(isIndexable({ ...production, VERCEL_ENV:'preview' }), false);
    assert.equal(isIndexable({ ...production, NEON_BRANCH:'preview' }), false);
    assert.equal(isIndexable({ ...production, SITE_INDEXABLE:'false' }), false);
    assert.equal(isIndexable({}), false);
    for (const path of PRIVATE_PATHS) assert.ok(!Object.hasOwn(PUBLIC_PAGES,path));
    assert.equal(blogPath('mi-artículo'), '/blog/mi-art%C3%ADculo');
    assert.equal(blogPath('../privado'), null);
});

test('game keyboard respects native controls and editable fields', () => {
    const outsideButton = { closest: selector => selector.startsWith('input') ? null : { closest: () => null } };
    const editField = { closest: selector => selector.startsWith('input') ? {} : null };
    const insideButton = { closest: selector => selector.startsWith('input') ? null : { closest: () => ({}), matches: () => true } };
    assert.equal(shouldHandleGameKey({ key:'Enter', target:outsideButton },'.game'), false);
    assert.equal(shouldHandleGameKey({ key:'a', target:editField },'.game'), false);
    assert.equal(shouldHandleGameKey({ key:'Enter', target:insideButton },'.game'), false);
    assert.equal(shouldHandleGameKey({ key:'a', target:insideButton },'.game'), true);
    assert.equal(shouldHandleGameKey({ key:'a', ctrlKey:true },'.game'), false);
});

test('Wordle result colors have readable white text and non-color markers', () => {
    const gameCss = readFileSync(new URL('../src/components/Games/WordleGame.css', import.meta.url), 'utf8');
    for (const status of ['correct', 'present', 'absent']) {
        const match = gameCss.match(new RegExp(`\\.wordle-shell \\.wordle-tile\\[data-status='${status}'\\] \\{[^}]*background-color: #([a-f0-9]{6});`));
        assert.ok(match, status);
        const rgb = match[1].match(/../g).map(hex => parseInt(hex,16));
        assert.ok(contrast([255,255,255],rgb) >= 4.5, status);
        assert.ok(gameCss.includes(`.wordle-tile[data-status='${status}']::after`), status);
    }
});
