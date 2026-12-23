import type { Metadata } from 'next';
import { isIndexable, PUBLIC_PAGES, EN_PUBLIC_PAGES, SITE_ORIGIN, localizedPath, languageAlternates } from './site-policy.mjs';

export const noIndex = { index: false, follow: false };
export const siteIndexable = () => isIndexable(process.env);
export const defaultDescription = PUBLIC_PAGES['/'][1];

export type SiteLanguage = 'es' | 'en';
export function pageMetadata(path: string, title: string, description: string, options: { private?: boolean; image?: string; article?: boolean; publishedTime?: string; language?: SiteLanguage; languages?: SiteLanguage[] } = {}): Metadata {
    const language = options.language ?? 'es';
    const languages = options.languages ?? ['es', 'en'];
    const canonical = new URL(localizedPath(path, language), SITE_ORIGIN).href;
    const fullTitle = `${title} | diegui.dev`;
    const index = siteIndexable() && !options.private;
    const image = options.image || (language === 'en' ? '/en/social-card.png' : '/social-card.png');
    const imageAlt = options.image ? title : 'Diego Araneda · diegui.dev';
    const publishedTime = options.publishedTime && Number.isFinite(Date.parse(options.publishedTime)) ? new Date(options.publishedTime).toISOString() : undefined;
    return {
        title: fullTitle, description,
        robots: index ? { index: true, follow: true } : noIndex,
        ...(options.private ? {} : {
            alternates: { canonical, languages: languageAlternates(path, languages) },
            openGraph: {
                ...(options.article ? { type: 'article' as const, publishedTime, authors: [SITE_ORIGIN + localizedPath('/bio', language)] } : { type: 'website' as const }),
                title: fullTitle, description,
                url: canonical, siteName: 'DieGui DeV', locale: language === 'en' ? 'en_US' : 'es_CL', alternateLocale: languages.includes(language === 'en' ? 'es' : 'en') ? [language === 'en' ? 'es_CL' : 'en_US'] : undefined, images: [{ url: image, alt: imageAlt, ...(!options.image ? { width: 1200, height: 630 } : {}) }],
            },
            twitter: { card: 'summary_large_image', title: fullTitle, description, images: [{ url: image, alt: imageAlt }] },
        }),
    };
}

export function publicPageMetadata(path: keyof typeof PUBLIC_PAGES, language: SiteLanguage = 'es'): Metadata {
    const [title, description] = (language === 'en' ? EN_PUBLIC_PAGES : PUBLIC_PAGES)[path];
    return pageMetadata(path, title, description, { language });
}
