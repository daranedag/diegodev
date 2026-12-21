import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getProjects, filterProjects } from '../src/data/projects.js';

const css = readFileSync(new URL('../src/styles/design-system.css', import.meta.url), 'utf8');
const palette = selector => Object.fromEntries([...css.match(new RegExp(selector + '\\s*\\{([^}]+)\\}'))[1].matchAll(/--ds-([\w-]+):\s*(\d+ \d+ \d+);/g)].map(([, key, value]) => [key, value.split(' ').map(Number)]));
const light = palette(':root');
const dark = {...light, ...palette(':root\\.dark')};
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
