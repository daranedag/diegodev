import type { Metadata } from 'next';
import { isIndexable, PUBLIC_PAGES, SITE_ORIGIN } from './site-policy.mjs';

export const noIndex = { index: false, follow: false };
export const siteIndexable = () => isIndexable(process.env);
export const defaultDescription = PUBLIC_PAGES['/'][1];

export function pageMetadata(path: string, title: string, description: string, options: { private?: boolean; image?: string; article?: boolean; publishedTime?: string } = {}): Metadata {
    const canonical = new URL(path, SITE_ORIGIN).href;
    const fullTitle = `${title} | diegui.dev`;
    const index = siteIndexable() && !options.private;
    const image = options.image || '/social-card.png';
    const imageAlt = options.image ? title : 'Diego Araneda · Ingeniero Civil en Informática · diegui.dev';
    const publishedTime = options.publishedTime && Number.isFinite(Date.parse(options.publishedTime)) ? new Date(options.publishedTime).toISOString() : undefined;
    return {
        title: fullTitle, description,
        robots: index ? { index: true, follow: true } : noIndex,
        ...(options.private ? {} : {
            alternates: { canonical },
            openGraph: {
                ...(options.article ? { type: 'article' as const, publishedTime, authors: [SITE_ORIGIN + '/bio'] } : { type: 'website' as const }),
                title: fullTitle, description,
                url: canonical, siteName: 'DieGui DeV', locale: 'es_CL', images: [{ url: image, alt: imageAlt, ...(!options.image ? { width: 1200, height: 630 } : {}) }],
            },
            twitter: { card: 'summary_large_image', title: fullTitle, description, images: [{ url: image, alt: imageAlt }] },
        }),
    };
}

export function publicPageMetadata(path: keyof typeof PUBLIC_PAGES): Metadata {
    const [title, description] = PUBLIC_PAGES[path];
    return pageMetadata(path, title, description);
}
