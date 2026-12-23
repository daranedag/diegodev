import type { MetadataRoute } from 'next';
import { siteIndexable } from '@/lib/site-metadata';
import { executeDataOperation } from '@/server/data';
import { localizedSitemap } from '@/lib/localized-sitemap.mjs';
import type { SiteLanguage } from '@/lib/site-metadata';

export const dynamic = 'force-dynamic';

async function publishedTranslations(language: SiteLanguage) {
    const posts = [];
    try {
        for (let offset = 0; offset < 10000; offset += 100) {
            const { data } = await executeDataOperation('blog_posts', {
                op: 'select', select: 'id,slug,cover_image_url,published_at,views_count,reading_time_minutes,blog_post_translations!inner(title,excerpt)',
                filters: [{ field: 'blog_post_translations.language_code', op: 'eq', value: language }],
                order: { field: 'published_at', ascending: false }, range: [offset, offset + 99],
            });
            if (!Array.isArray(data)) return [];
            posts.push(...data);
            if (data.length < 100) break;
        }
    } catch { console.warn('Published blog sitemap temporarily unavailable'); return []; }
    return posts;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    if (!siteIndexable()) return [];
    const [es, en] = await Promise.all([publishedTranslations('es'), publishedTranslations('en')]);
    return localizedSitemap({ es, en });
}
