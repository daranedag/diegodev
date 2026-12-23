export const BLOG_PAGE_SIZE = 6;
export const BLOG_LIST_SELECT = 'id,slug,cover_image_url,published_at,views_count,reading_time_minutes,blog_post_translations!inner(title,excerpt,meta_description),blog_post_tags(blog_tags(slug,blog_tag_translations!inner(name)))';
export const BLOG_ARTICLE_SELECT = 'id,slug,cover_image_url,published_at,views_count,reading_time_minutes,blog_post_translations!inner(title,excerpt,content,meta_description),blog_post_tags(blog_tags(slug,blog_tag_translations!inner(name)))';

export function blogArticleOperation(slug, language = 'es') {
    return {
        op: 'select', select: BLOG_ARTICLE_SELECT,
        filters: [{ field: 'slug', op: 'eq', value: slug }, { field: 'blog_post_translations.language_code', op: 'eq', value: normalizeBlogLanguage(language) }],
        single: 'single',
    };
}

export function blogTranslationOperation(slug, language = 'es') {
    return { ...blogArticleOperation(slug, language), select: 'id,slug,cover_image_url,published_at,views_count,reading_time_minutes,blog_post_translations!inner(title,excerpt)' };
}

export function hasBlogTranslation(post, slug) {
    return post?.slug === slug && typeof post?.blog_post_translations?.[0]?.title === 'string' && !!post.blog_post_translations[0].title.trim();
}

export function matchingArticleSeed(initial, slug, language, reload) {
    return normalizeBlogLanguage(language) === (initial?.language ?? 'es') && reload === 0 && initial?.slug === slug && typeof initial.blog_post_translations?.[0]?.content === 'string'
        ? initial : null;
}

export function normalizeBlogLanguage(language) {
    return language === 'en' || language?.startsWith('en-') ? 'en' : 'es';
}

export function initialBlogOperation(language = 'es') {
    return {
        op: 'select',
        select: BLOG_LIST_SELECT,
        count: 'exact',
        filters: [
            { field: 'status', op: 'eq', value: 'published' },
            { field: 'blog_post_translations.language_code', op: 'eq', value: normalizeBlogLanguage(language) },
        ],
        order: { field: 'published_at', ascending: false },
        range: [0, BLOG_PAGE_SIZE - 1],
    };
}

// Reuse the SSR snapshot only for its language and first page, not explicit retries.
export function matchingBlogSeed(initialPage, language, page, reload) {
    return initialPage?.language === normalizeBlogLanguage(language) && page === 0 && reload === 0
        ? initialPage : null;
}
