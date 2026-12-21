import type { Metadata } from 'next';
import { isIndexable, PUBLIC_PAGES, SITE_ORIGIN } from './site-policy.mjs';

export const noIndex = { index: false, follow: false };
export const siteIndexable = () => isIndexable(process.env);
export const defaultDescription = PUBLIC_PAGES['/'][1];

export function pageMetadata(path: string, title: string, description: string, options: { private?: boolean; image?: string; article?: boolean } = {}): Metadata {
    const canonical = new URL(path, SITE_ORIGIN).href;
    const fullTitle = `${title} | diegui.dev`;
    const index = siteIndexable() && !options.private;
    const image = options.image || '/favicon.png';
    return {
        title: fullTitle, description,
        robots: index ? { index: true, follow: true } : noIndex,
        ...(options.private ? {} : {
            alternates: { canonical },
            openGraph: {
                type: options.article ? 'article' : 'website', title: fullTitle, description,
                url: canonical, siteName: 'DieGui DeV', locale: 'es_CL', images: [{ url: image, alt: title }],
            },
            twitter: { card: options.image ? 'summary_large_image' : 'summary', title: fullTitle, description, images: [image] },
        }),
    };
}

export function publicPageMetadata(path: keyof typeof PUBLIC_PAGES): Metadata {
    const [title, description] = PUBLIC_PAGES[path];
    return pageMetadata(path, title, description);
}
