import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { PageScreen } from '@/app/page-screen';
import { StructuredData } from '@/app/structured-data';
import { blogPath, safeHttpUrl } from '@/lib/site-policy.mjs';
import { pageMetadata, noIndex, type SiteLanguage } from '@/lib/site-metadata';
import { blogArticleOperation, blogTranslationOperation, hasBlogTranslation } from '@/lib/blog-list.mjs';
import { articleGraph } from '@/lib/structured-data.mjs';
import { executeDataOperation } from '@/server/data';
import { ApiError } from '@/server/auth';
import { sanitizeArticleSeed } from '@/server/blog-content.mjs';

const getArticle = cache(async (slug: string, language: SiteLanguage) => {
    try {
        const { data } = await executeDataOperation('blog_posts', blogArticleOperation(slug, language));
        const found = hasBlogTranslation(data, slug);
        return { data: found ? data : null, missing: !found };
    } catch (error) { return { data: null, missing: error instanceof ApiError && error.status === 404 }; }
});

// One lightweight published translation lookup, shared by metadata and page.
// A failure must never imply that an alternate exists.
const getArticleContext = cache(async (slug: string, language: SiteLanguage) => {
    const article = await getArticle(slug, language);
    const other = language === 'en' ? 'es' : 'en';
    const languages: SiteLanguage[] = [language];
    if (article.data) {
        try {
            const { data } = await executeDataOperation('blog_posts', blogTranslationOperation(slug, other));
            if (hasBlogTranslation(data, slug)) languages.push(other);
        } catch { /* do not advertise missing/unverified translations */ }
    }
    return { ...article, languages };
});

export async function articleMetadata(slug: string, language: SiteLanguage): Promise<Metadata> {
    const path = blogPath(slug);
    const fallback = { title: language === 'en' ? 'Article | diegui.dev' : 'Artículo | diegui.dev', robots: noIndex };
    if (!path) return fallback;
    const { data, languages } = await getArticleContext(slug, language);
    const translation = data?.blog_post_translations?.[0];
    if (!translation?.title) return fallback;
    return pageMetadata(path, translation.title, translation.meta_description || translation.excerpt || (language === 'en' ? 'Article by Diego Araneda.' : 'Artículo de Diego Araneda.'), {
        language, languages, article: true, image: safeHttpUrl(data.cover_image_url) || undefined, publishedTime: data.published_at,
    });
}

export async function BlogArticle({ slug, language }: { slug: string; language: SiteLanguage }) {
    if (!blogPath(slug)) notFound();
    const article = await getArticleContext(slug, language);
    if (article.missing) notFound();
    const sanitized = sanitizeArticleSeed(article.data);
    const seed = sanitized ? { ...sanitized, language } : null;
    return <><StructuredData data={articleGraph(slug, seed, language)} /><PageScreen screen="blogPost" initialBlogPost={seed} alternateAvailable={article.languages.length === 2} /></>;
}
