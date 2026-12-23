import { PageScreen } from '@/app/page-screen';
import { StructuredData } from '@/app/structured-data';
import type { SiteLanguage } from '@/lib/site-metadata';
import { BLOG_PAGE_SIZE, initialBlogOperation } from '@/lib/blog-list.mjs';
import { publicPageGraph } from '@/lib/structured-data.mjs';
import { executeDataOperation } from '@/server/data';

export async function BlogIndex({ language }: { language: SiteLanguage }) {
    let initialBlogPage = null;
    try {
        const { data, count } = await executeDataOperation('blog_posts', initialBlogOperation(language));
        if (Array.isArray(data)) initialBlogPage = { language, posts: data, totalPages: Math.ceil((count ?? data.length) / BLOG_PAGE_SIZE) };
    } catch { /* client may retry a temporary upstream failure */ }
    return <><StructuredData data={publicPageGraph('/blog', { language, posts: initialBlogPage?.posts ?? [] })} /><PageScreen screen="blog" initialBlogPage={initialBlogPage} /></>;
}
