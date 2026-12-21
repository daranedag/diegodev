import { publicPageMetadata } from '@/lib/site-metadata';
import { PageScreen } from '@/app/page-screen';
import { executeDataOperation } from '@/server/data';
import { BLOG_PAGE_SIZE, initialBlogOperation } from '@/lib/blog-list.mjs';

export const metadata = publicPageMetadata('/blog');
export const dynamic = 'force-dynamic';

export default async function Page() {
    // Match the initial Spanish i18n render. English remains available on hydration.
    // Use the same published-only public BFF operation, without a second HTTP hop.
    let initialBlogPage = null;
    try {
        const { data, count } = await executeDataOperation('blog_posts', initialBlogOperation());
        if (Array.isArray(data)) {
            initialBlogPage = { language: 'es', posts: data, totalPages: Math.ceil((count ?? data.length) / BLOG_PAGE_SIZE) };
        }
    } catch {
        // A temporary upstream error is not an empty blog; let the client retry normally.
    }
    return <PageScreen screen="blog" initialBlogPage={initialBlogPage} />;
}
