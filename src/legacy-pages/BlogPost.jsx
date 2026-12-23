import { useState, useEffect } from 'react';
import { useParams, Link } from '@/navigation';
import { useTranslation } from 'react-i18next';
import DOMPurify from 'dompurify';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import BlogCard, { PostMeta, PostTags } from '../components/Blog/BlogCard';
import BlogCover from '../components/Blog/BlogCover';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BlogService from '../services/BlogService';
import PropTypes from 'prop-types';
import { Button, LoadingState, Skeleton, Notice } from '../components/ui';
import { matchingArticleSeed, normalizeBlogLanguage } from '../lib/blog-list.mjs';

const ALLOWED_IFRAME_HOSTS = new Set([
    'www.youtube.com',
    'youtube.com',
    'player.vimeo.com',
]);

function sanitizeBlogContent(content) {
    const documentFragment = DOMPurify.sanitize(content || '', {
        ADD_TAGS: ['iframe'],
        ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling'],
        RETURN_DOM_FRAGMENT: true,
    });
    documentFragment.querySelectorAll('iframe').forEach((iframe) => {
        try {
            const source = new URL(iframe.getAttribute('src') || '', window.location.origin);
            if (source.protocol !== 'https:' || !ALLOWED_IFRAME_HOSTS.has(source.hostname)) {
                iframe.remove();
                return;
            }
            iframe.setAttribute('src', source.toString());
            iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
            iframe.setAttribute('referrerpolicy', 'no-referrer');
            iframe.setAttribute('loading', 'lazy');
        } catch {
            iframe.remove();
        }
    });
    // Avoid eagerly downloading every image in long articles. Leave the first
    // content image eligible for early loading in articles without a cover.
    documentFragment.querySelectorAll('img').forEach((img, index) => {
        img.setAttribute('decoding', 'async');
        if (index > 0) img.setAttribute('loading', 'lazy');
    });
    const container = document.createElement('div');
    container.append(documentFragment);
    return container.innerHTML;
}

// The RSC seed contains public but untrusted HTML. Never insert it into the
// document on the server or before the browser sanitizer has run.
function BlogContent({ content }) {
    const { t } = useTranslation();
    const [sanitized, setSanitized] = useState(null);
    useEffect(() => {
        setSanitized({ content, html: sanitizeBlogContent(content) });
    }, [content]);
    if (sanitized?.content !== content || !sanitized) return <LoadingState label={t('blog.loading')}><div className="mx-auto mt-8 max-w-3xl space-y-4"><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-4/5" /><Skeleton className="h-5 w-full" /></div></LoadingState>;
    return <div className="blog-content mx-auto mt-8 max-w-3xl" dangerouslySetInnerHTML={{ __html: sanitized.html }} />;
}

/** @param {{isDark: boolean, toggleTheme: () => void, initialBlogPost?: Record<string, unknown> | null}} props */
const BlogPost = ({ isDark, toggleTheme, initialBlogPost = null }) => {
    const { slug } = useParams();
    const { t, i18n } = useTranslation();
    const language = normalizeBlogLanguage(i18n.language);
    const [post, setPost] = useState(initialBlogPost);
    const [loading, setLoading] = useState(!initialBlogPost);
    const [error, setError] = useState(false);
    const [relatedPosts, setRelatedPosts] = useState([]);
    const [reload, setReload] = useState(0);

    useEffect(() => {
        let cancelled = false;
        const initial = matchingArticleSeed(initialBlogPost, slug, language, reload);
        setLoading(!initial);
        setError(false);
        setPost(initial);
        setRelatedPosts([]);
        if (!slug) { setLoading(false); return; }
        // Metadata and the article share one SSR query. Reuse that full article
        // during hydration; translations and explicit retries still fetch fresh.
        (initial ? Promise.resolve(initial) : BlogService.getPostBySlug(slug, language))
            .then(data => {
                if (cancelled) return;
                setPost(data);
                setLoading(false);
                if (data) BlogService.getRelatedPosts(data.id, language)
                    .then(related => { if (!cancelled) setRelatedPosts(related); })
                    .catch(err => console.warn('Error fetching related posts:', err));
            })
            .catch(err => {
                if (!cancelled) { console.error('Error fetching post:', err); setError(true); setLoading(false); }
            });
        return () => { cancelled = true; };
    }, [slug, language, reload, initialBlogPost]);

    const translation = post?.blog_post_translations?.[0];
    return (
        <div className="flex min-h-screen w-full flex-col bg-canvas font-sans text-ink transition-colors duration-300">
            <Header isDark={isDark} toggleTheme={toggleTheme} />
            <main id="main-content" tabIndex={-1} className="flex-1">
                <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
                    <Link to="/blog" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-brand hover:underline"><ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />{t('blog.back')}</Link>
                    {loading ? <LoadingState label={t('blog.loading')}><div className="mt-6 space-y-4"><Skeleton className="h-12 w-3/4" /><Skeleton className="h-5 w-1/3" /><Skeleton className="aspect-video w-full" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-4/5" /></div></LoadingState>
                    : error || !post || !translation ? <div className="ds-card mt-6 flex flex-col items-start gap-4 p-6"><Notice tone={error ? 'danger' : 'info'}>{t(error ? 'blog.loadError' : 'blog.notFound')}</Notice><Button onClick={() => setReload(value => value + 1)}>{t('blog.reload')}</Button></div>
                    : <>
                        <article className="mt-6">
                            <header className="mx-auto max-w-3xl space-y-4">
                                <PostMeta post={post} />
                                <h1 className="break-words font-heading text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">{translation.title}</h1>
                                {translation.excerpt && <p className="text-lg leading-relaxed text-muted sm:text-xl">{translation.excerpt}</p>}
                                <PostTags post={post} />
                            </header>
                            {post.cover_image_url && <div className="my-8 aspect-video overflow-hidden rounded-ds-xl border border-line bg-subtle"><BlogCover source={post.cover_image_url} detail priority /></div>}
                            {translation.content === undefined
                                ? <LoadingState label={t('blog.loading')}><div className="mx-auto mt-8 max-w-3xl space-y-4"><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-4/5" /><Skeleton className="h-5 w-full" /></div></LoadingState>
                                : <BlogContent content={translation.content} />}
                        </article>
                        {relatedPosts.length > 0 && <section className="mt-16 border-t border-line pt-8" aria-labelledby="related-title">
                            <h2 id="related-title" className="mb-6 font-heading text-2xl font-semibold text-ink">{t('blog.relatedPosts')}</h2>
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{relatedPosts.map(item => <BlogCard key={item.id} post={item} related />)}</div>
                        </section>}
                    </>}
                </div>
            </main>
            <Footer />
        </div>
    );
};
BlogPost.propTypes = { isDark: PropTypes.bool.isRequired, toggleTheme: PropTypes.func.isRequired, initialBlogPost: PropTypes.object };
export default BlogPost;
