import { blogPath, PUBLIC_PAGES, safeHttpUrl, SITE_ORIGIN } from './site-policy.mjs';
import { getProjects } from '../data/projects.js';
import es from '../locales/es.json' with { type: 'json' };

export const PERSON_ID = `${SITE_ORIGIN}/bio#person`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const absolute = path => new URL(path, SITE_ORIGIN).href;
const ref = id => ({ '@id': id });
const graph = (...nodes) => ({ '@context': 'https://schema.org', '@graph': nodes });
const cleanText = value => typeof value === 'string' ? value.trim() : '';
const personReference = () => ({ '@type': 'Person', '@id': PERSON_ID, name: es.hero.name, url: absolute('/bio') });

function person(portrait) {
    return {
        ...personReference(),
        jobTitle: es.hero.role,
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
    return { '@type': 'WebSite', '@id': WEBSITE_ID, url: absolute('/'), name: 'DieGui DeV', alternateName: 'diegui.dev', inLanguage: 'es', publisher: ref(PERSON_ID) };
}

function page(path, type, name, description) {
    const url = absolute(path);
    return { '@type': type, '@id': `${url}#webpage`, url, name, ...(description ? { description } : {}), inLanguage: 'es', isPartOf: ref(WEBSITE_ID) };
}

function list(items) {
    return { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })) };
}

const gameNames = {
    '/games/wordle': es.wordle.gameLabel,
    '/games/arrow-cube': es.arrowCube.gameLabel,
    '/games/cryptogram': es.cryptogram.gameLabel,
    '/games/tantrix': es.tantrix.gameLabel,
};

/**
 * Build markup only for the allowlisted public routes and Spanish SSR content.
 * @param {string} path
 * @param {{portrait?: string, posts?: Array<{slug?: string, blog_post_translations?: Array<{title?: string}>}>}} [options]
 */
export function publicPageGraph(path, { portrait = '', posts = [] } = {}) {
    if (!Object.hasOwn(PUBLIC_PAGES, path)) return null;
    const [name, description] = PUBLIC_PAGES[path];
    if (path === '/') return graph(website(), person(portrait), { ...page(path, 'WebPage', name, description), mainEntity: ref(PERSON_ID) });
    if (path === '/bio') return graph(person(portrait), { ...page(path, 'ProfilePage', name, description), mainEntity: ref(PERSON_ID) });
    if (path === '/cv') return graph({ ...page(path, 'WebPage', name, description), about: personReference() });
    if (path === '/portfolio') {
        const projects = getProjects(key => key.split('.').reduce((value, part) => value?.[part], es));
        const items = projects.map(project => ({
            '@type': project.id === 'project6' ? 'SoftwareApplication' : 'CreativeWork',
            name: project.title, description: project.description,
            ...(safeHttpUrl(project.productionLink) ? { url: safeHttpUrl(project.productionLink) } : {}),
            ...(project.id === 'project6' ? { creator: personReference() } : {}),
        }));
        return graph({ ...page(path, 'CollectionPage', name, description), mainEntity: list(items) });
    }
    if (path === '/blog') {
        const items = (Array.isArray(posts) ? posts : []).flatMap(post => {
            const articlePath = blogPath(post?.slug);
            const headline = cleanText(post?.blog_post_translations?.[0]?.title);
            return articlePath && headline ? [{ '@type': 'WebPage', '@id': `${absolute(articlePath)}#webpage`, url: absolute(articlePath), name: headline }] : [];
        });
        return graph({ ...page(path, 'CollectionPage', name, description), ...(items.length ? { mainEntity: list(items) } : {}) });
    }
    if (Object.hasOwn(gameNames, path)) {
        const application = { '@type': 'WebApplication', '@id': `${absolute(path)}#game`, url: absolute(path), name: gameNames[path], description, applicationCategory: 'GameApplication', inLanguage: 'es' };
        return graph({ ...page(path, 'WebPage', name, description), mainEntity: ref(application['@id']) }, application);
    }
    return null;
}

/** The caller supplies only the published, sanitized Spanish server seed. */
export function articleGraph(slug, post) {
    const path = blogPath(slug);
    const translation = post?.blog_post_translations?.[0];
    const headline = cleanText(translation?.title);
    if (!path || post?.slug !== slug || !headline || !cleanText(translation?.content)) return null;
    const url = absolute(path);
    const description = cleanText(translation.excerpt);
    const image = safeHttpUrl(post.cover_image_url);
    const published = typeof post.published_at === 'string' && Number.isFinite(Date.parse(post.published_at)) ? new Date(post.published_at).toISOString() : null;
    const article = {
        '@type': 'BlogPosting', '@id': `${url}#article`, url, headline, inLanguage: 'es',
        ...(description ? { description } : {}),
        ...(image ? { image } : {}),
        ...(published ? { datePublished: published } : {}),
        author: personReference(), publisher: personReference(), mainEntityOfPage: ref(`${url}#webpage`),
    };
    const breadcrumbs = {
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
        itemListElement: [['/', es.header.home], ['/blog', es.header.blog], [path, headline]].map(([href, name], index) => ({ '@type': 'ListItem', position: index + 1, name, item: absolute(href) })),
    };
    return graph({ ...page(path, 'WebPage', headline, description), mainEntity: ref(article['@id']), breadcrumb: ref(breadcrumbs['@id']) }, article, breadcrumbs);
}

// JSON inside HTML's raw-text script element: escape markup and separators,
// not HTML entities, so the result remains valid JSON even for hostile titles.
export function serializeJsonLd(value) {
    return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
