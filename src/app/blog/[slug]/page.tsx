import type { Metadata } from 'next';
import { PageScreen } from '@/app/page-screen';
import { blogPath, safeHttpUrl } from '@/lib/site-policy.mjs';
import { pageMetadata, noIndex } from '@/lib/site-metadata';
import { executeDataOperation } from '@/server/data';
import { ApiError } from '@/server/auth';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { blogArticleOperation } from '@/lib/blog-list.mjs';
import { sanitizeArticleSeed } from '@/server/blog-content.mjs';
import { StructuredData } from '@/app/structured-data';
import { articleGraph } from '@/lib/structured-data.mjs';

export const dynamic = 'force-dynamic';

// Share the published article between metadata and the server-rendered page.
// Never treat a temporarily unavailable data service as a missing article.
const getArticle = cache(async (slug: string, language: 'es' | 'en') => {
    try {
        const { data } = await executeDataOperation('blog_posts', blogArticleOperation(slug, language));
        return { data, missing: false };
    } catch (error) { return { data: null, missing: error instanceof ApiError && error.status === 404 }; }
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const path = blogPath(slug);
    const fallback = { title: 'Artículo | diegui.dev', robots: noIndex };
    if (!path) return fallback;
    try {
        const { data } = await getArticle(slug, 'es');
        const translation = data?.blog_post_translations?.[0];
        if (!translation?.title) return fallback;
        return pageMetadata(path, translation.title, translation.meta_description || translation.excerpt || 'Artículo de Diego Araneda.', {
            article: true, image: safeHttpUrl(data.cover_image_url) || undefined, publishedTime: data.published_at,
        });
    } catch { return fallback; }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    if (!blogPath(slug)) notFound();
    const article = await getArticle(slug, 'es');
    if (article.missing && (await getArticle(slug, 'en')).missing) notFound();
    // Only sanitized public HTML crosses the RSC boundary. Client-side
    // translation/retry results still pass through the browser sanitizer.
    const seed = sanitizeArticleSeed(article.data);
    return <><StructuredData data={articleGraph(slug, seed)} /><PageScreen screen="blogPost" initialBlogPost={seed} /></>;
}
