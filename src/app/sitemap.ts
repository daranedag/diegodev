import type { MetadataRoute } from 'next';
import { SITE_ORIGIN, PUBLIC_PAGES, blogPath } from '@/lib/site-policy.mjs';
import { siteIndexable } from '@/lib/site-metadata';
import { executeDataOperation } from '@/server/data';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    if (!siteIndexable()) return [];
    const pages: MetadataRoute.Sitemap = Object.keys(PUBLIC_PAGES).map(path => ({ url: SITE_ORIGIN + path }));
    // Only published Spanish articles, matching the canonical language of the site.
    try {
        for (let offset = 0; offset < 10000; offset += 100) {
            const { data } = await executeDataOperation('blog_posts', {
                op: 'select', select: 'id,slug,cover_image_url,published_at,views_count,reading_time_minutes,blog_post_translations!inner(title,excerpt)',
                filters: [{ field: 'blog_post_translations.language_code', op: 'eq', value: 'es' }],
                order: { field: 'published_at', ascending: false }, range: [offset, offset + 99],
            });
            if (!Array.isArray(data)) break;
            for (const post of data) {
                const path = blogPath(post.slug);
                if (path) pages.push({ url: SITE_ORIGIN + path });
            }
            if (data.length < 100) break;
        }
    } catch { console.warn('Published blog sitemap temporarily unavailable'); }
    return pages;
}
