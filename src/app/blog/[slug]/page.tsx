import type { Metadata } from 'next';
import { PageScreen } from '@/app/page-screen';
import { blogPath, safeHttpUrl } from '@/lib/site-policy.mjs';
import { pageMetadata, noIndex } from '@/lib/site-metadata';
import { executeDataOperation } from '@/server/data';
import { ApiError } from '@/server/auth';
import { cache } from 'react';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

// Share the public article summary between metadata and the server-rendered page.
// Never treat a temporarily unavailable data service as a missing article.
const getSummary = cache(async (slug: string, language: 'es' | 'en') => {
    try {
        const { data } = await executeDataOperation('blog_posts', {
            op: 'select', select: 'id,slug,cover_image_url,published_at,views_count,reading_time_minutes,blog_post_translations!inner(title,excerpt,meta_description),blog_post_tags(blog_tags(slug,blog_tag_translations!inner(name)))',
            filters: [{ field: 'slug', op: 'eq', value: slug }, { field: 'blog_post_translations.language_code', op: 'eq', value: language }],
            single: 'single',
        });
        return { data, missing: false };
    } catch (error) { return { data: null, missing: error instanceof ApiError && error.status === 404 }; }
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const path = blogPath(slug);
    const fallback = { title: 'Artículo | diegui.dev', robots: noIndex };
    if (!path) return fallback;
    try {
        const { data } = await getSummary(slug, 'es');
        const translation = data?.blog_post_translations?.[0];
        if (!translation?.title) return fallback;
        return pageMetadata(path, translation.title, translation.meta_description || translation.excerpt || 'Artículo de Diego Araneda.', {
            article: true, image: safeHttpUrl(data.cover_image_url) || undefined,
        });
    } catch { return fallback; }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    if (!blogPath(slug)) notFound();
    const summary = await getSummary(slug, 'es');
    if (summary.missing && (await getSummary(slug, 'en')).missing) notFound();
    return <PageScreen screen="blogPost" initialBlogPost={summary.data} />;
}
