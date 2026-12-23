import { PUBLIC_PAGES, SITE_ORIGIN, blogPath, localizedPath, languageAlternates } from './site-policy.mjs';
import { hasBlogTranslation } from './blog-list.mjs';

/** @param {{es?: Array<any>, en?: Array<any>}} translations */
export function localizedSitemap(translations = {}) {
    const paths = new Map(Object.keys(PUBLIC_PAGES).map(path => [path, new Set(['es', 'en'])]));
    for (const language of ['es', 'en']) {
        for (const post of translations[language] ?? []) {
            const path = blogPath(post?.slug);
            if (!path || !hasBlogTranslation(post, post.slug)) continue;
            if (!paths.has(path)) paths.set(path, new Set());
            paths.get(path).add(language);
        }
    }
    return [...paths].flatMap(([base, available]) => {
        const languages = [...available];
        const alternates = languageAlternates(base, languages);
        return languages.map(language => ({ url: SITE_ORIGIN + localizedPath(base, language), ...(alternates ? { alternates: { languages: alternates } } : {}) }));
    });
}
