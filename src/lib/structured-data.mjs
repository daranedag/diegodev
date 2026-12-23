import { blogPath, PUBLIC_PAGES, EN_PUBLIC_PAGES, localizedPath, safeHttpUrl, SITE_ORIGIN } from './site-policy.mjs';
import { getProjects } from '../data/projects.js';
import { commercialCopy, caseStudy } from './commercial-content.mjs';
import { projectPath } from './commercial-routes.mjs';
import es from '../locales/es.json' with { type: 'json' };
import en from '../locales/en.json' with { type: 'json' };

export const PERSON_ID = `${SITE_ORIGIN}/bio#person`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const absolute = path => new URL(path, SITE_ORIGIN).href;
const ref = id => ({ '@id': id });
const graph = (...nodes) => ({ '@context': 'https://schema.org', '@graph': nodes });
const cleanText = value => typeof value === 'string' ? value.trim() : '';
const locale = language => language === 'en' ? en : es;
const personReference = (language = 'es') => ({ '@type': 'Person', '@id': PERSON_ID, name: es.hero.name, url: absolute(localizedPath('/bio', language)) });

function person(portrait, language) {
    return {
        ...personReference(language),
        jobTitle: locale(language).hero.role,
        workLocation: { '@type': 'Place', name: 'Valdivia, Chile' },
        ...(portrait ? { image: absolute(portrait) } : {}),
        sameAs: [
            'https://www.linkedin.com/in/daranedag/',
            'https://github.com/daranedag/',
            'https://x.com/mr_diegui',
            'https://www.instagram.com/mrdiegui/',
        ],
    };
}

function website() {
    return { '@type': 'WebSite', '@id': WEBSITE_ID, url: absolute('/'), name: 'DieGui DeV', alternateName: 'diegui.dev', inLanguage: ['es', 'en'], publisher: ref(PERSON_ID) };
}

function page(path, type, name, description, language) {
    const url = absolute(localizedPath(path, language));
    return { '@type': type, '@id': `${url}#webpage`, url, name, ...(description ? { description } : {}), inLanguage: language, isPartOf: ref(WEBSITE_ID) };
}

function list(items) {
    return { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })) };
}

function projectEntity(project, language) {
    const path = projectPath(project.id);
    return {
        '@type': project.id === 'project6' ? 'SoftwareApplication' : 'CreativeWork',
        '@id': absolute(path) + '#project',
        name: project.title, description: project.description,
        ...(safeHttpUrl(project.productionLink) ? { url: safeHttpUrl(project.productionLink) } : {}),
        subjectOf: ref(absolute(localizedPath(path, language)) + '#webpage'),
        ...(project.id === 'project6' ? { creator: personReference(language) } : {}),
    };
}

const gameKeys = {
    '/games/wordle': 'wordle',
    '/games/arrow-cube': 'arrowCube',
    '/games/cryptogram': 'cryptogram',
    '/games/tantrix': 'tantrix',
};

/**
 * Build markup only for the allowlisted public routes and matching SSR content.
 * @param {string} path
 * @param {{portrait?: string, posts?: Array<{slug?: string, blog_post_translations?: Array<{title?: string}>}>, language?: 'es'|'en'}} [options]
 */
export function publicPageGraph(path, { portrait = '', posts = [], language = 'es' } = {}) {
    if (!Object.hasOwn(PUBLIC_PAGES, path)) return null;
    const [name, description] = (language === 'en' ? EN_PUBLIC_PAGES : PUBLIC_PAGES)[path];
    if (path === '/') return graph(website(), person(portrait, language), { ...page(path, 'WebPage', name, description, language), mainEntity: ref(PERSON_ID) });
    if (path === '/bio') return graph(person(portrait, language), { ...page(path, 'ProfilePage', name, description, language), mainEntity: ref(PERSON_ID) });
    if (path === '/cv') return graph({ ...page(path, 'WebPage', name, description, language), about: personReference(language) });
    if (path === '/portfolio') {
        const projects = getProjects(key => key.split('.').reduce((value, part) => value?.[part], locale(language)));
        const items = projects.map(project => projectEntity(project, language));
        return graph({ ...page(path, 'CollectionPage', name, description, language), mainEntity: list(items) });
    }
    if (path === '/services') {
        const services = commercialCopy(language).areas.map(area => ({
            '@type': 'Service', '@id': absolute('/services') + '#' + area.id,
            url: absolute(localizedPath('/services', language)) + '#' + area.id,
            name: area.name, description: area.description, provider: personReference(language),
        }));
        return graph({ ...page(path, 'CollectionPage', name, description, language), mainEntity: list(services) });
    }
    if (path.startsWith('/portfolio/')) {
        const project = caseStudy(path.slice('/portfolio/'.length), language);
        if (!project) return null;
        const entity = projectEntity(project, language);
        const breadcrumbs = {
            '@type': 'BreadcrumbList', '@id': absolute(localizedPath(path, language)) + '#breadcrumb',
            itemListElement: [['/', locale(language).header.home], ['/portfolio', locale(language).header.portfolio], [path, project.title]].map(([href, name], index) => ({ '@type': 'ListItem', position: index + 1, name, item: absolute(localizedPath(href, language)) })),
        };
        return graph({ ...page(path, 'WebPage', name, description, language), mainEntity: ref(entity['@id']), breadcrumb: ref(breadcrumbs['@id']) }, entity, breadcrumbs);
    }
    if (path === '/blog') {
        const items = (Array.isArray(posts) ? posts : []).flatMap(post => {
            const basePath = blogPath(post?.slug);
            const articlePath = basePath && localizedPath(basePath, language);
            const headline = cleanText(post?.blog_post_translations?.[0]?.title);
            return articlePath && headline ? [{ '@type': 'WebPage', '@id': `${absolute(articlePath)}#webpage`, url: absolute(articlePath), name: headline }] : [];
        });
        return graph({ ...page(path, 'CollectionPage', name, description, language), ...(items.length ? { mainEntity: list(items) } : {}) });
    }
    if (Object.hasOwn(gameKeys, path)) {
        const application = { '@type': 'WebApplication', '@id': `${absolute(path)}#game`, url: absolute(localizedPath(path, language)), name: locale(language)[gameKeys[path]].gameLabel, description, applicationCategory: 'GameApplication', inLanguage: language };
        return graph({ ...page(path, 'WebPage', name, description, language), mainEntity: ref(application['@id']) }, application);
    }
    return null;
}

/** The caller supplies only the published, sanitized server seed. */
export function articleGraph(slug, post, language = 'es') {
    const path = blogPath(slug);
    const translation = post?.blog_post_translations?.[0];
    const headline = cleanText(translation?.title);
    if (!path || post?.slug !== slug || !headline || !cleanText(translation?.content)) return null;
    const url = absolute(localizedPath(path, language));
    const description = cleanText(translation.excerpt);
    const image = safeHttpUrl(post.cover_image_url);
    const published = typeof post.published_at === 'string' && Number.isFinite(Date.parse(post.published_at)) ? new Date(post.published_at).toISOString() : null;
    const article = {
        '@type': 'BlogPosting', '@id': `${url}#article`, url, headline, inLanguage: language,
        ...(description ? { description } : {}),
        ...(image ? { image } : {}),
        ...(published ? { datePublished: published } : {}),
        author: personReference(language), publisher: personReference(language), mainEntityOfPage: ref(`${url}#webpage`),
    };
    const breadcrumbs = {
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
        itemListElement: [['/', locale(language).header.home], ['/blog', locale(language).header.blog], [path, headline]].map(([href, name], index) => ({ '@type': 'ListItem', position: index + 1, name, item: absolute(localizedPath(href, language)) })),
    };
    return graph({ ...page(path, 'WebPage', headline, description, language), mainEntity: ref(article['@id']), breadcrumb: ref(breadcrumbs['@id']) }, article, breadcrumbs);
}

// JSON inside HTML's raw-text script element: escape markup and separators,
// not HTML entities, so the result remains valid JSON even for hostile titles.
export function serializeJsonLd(value) {
    return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
