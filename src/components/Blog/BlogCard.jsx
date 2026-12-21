import { useTranslation } from 'react-i18next';
import { ArrowRightIcon, ClockIcon } from '@heroicons/react/24/outline';
import { Link } from '@/navigation';
import { Badge } from '../ui';
import BlogCover from './BlogCover';

export function PostMeta({ post }) {
    const { t, i18n } = useTranslation();
    const date = post.published_at || post.created_at;
    const parsed = date ? new Date(date) : null;
    return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            {parsed && !Number.isNaN(parsed.getTime()) && <time dateTime={date}>{new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeZone: 'America/Santiago' }).format(parsed)}</time>}
            {post.reading_time_minutes > 0 && <span className="inline-flex items-center gap-1.5"><ClockIcon className="h-4 w-4 shrink-0" aria-hidden="true" />{t('blog.readingTime', { count: post.reading_time_minutes })}</span>}
            {post.views_count > 0 && <span>{t('blog.views', { count: post.views_count })}</span>}
        </div>
    );
}

export function PostTags({ post, limit = Infinity }) {
    const names = (post.blog_post_tags || []).map(row => row.blog_tags?.blog_tag_translations?.[0]?.name).filter(Boolean);
    return names.length > 0 && <ul className="flex flex-wrap gap-2">{[...new Set(names)].slice(0, limit).map(name => <li key={name}><Badge tone="brand">{name}</Badge></li>)}</ul>;
}

export default function BlogCard({ post, featured = false, related = false, priority = featured }) {
    const { t } = useTranslation();
    const title = post.blog_post_translations?.[0]?.title || post.title || t('blog.untitled');
    const excerpt = post.blog_post_translations?.[0]?.excerpt || post.excerpt || post.description;
    const cover = post.cover_image_url || post.image;
    const Heading = related ? 'h3' : 'h2';
    return (
        <article className={`min-w-0 ${featured ? 'sm:col-span-2 lg:col-span-3' : ''}`}>
            <Link to={`/blog/${post.slug}`} className={`group grid h-full overflow-hidden rounded-ds-lg border border-line bg-panel text-ink transition-colors hover:border-brand ${featured && cover ? 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center' : 'grid-rows-[auto_1fr]'}`}>
                {cover && <div className="aspect-[16/10] overflow-hidden bg-subtle"><BlogCover source={cover} featured={featured} priority={priority} /></div>}
                <div className={`flex min-w-0 flex-col items-start gap-3 ${featured ? 'p-6 sm:p-8 lg:p-10' : 'p-5 sm:p-6'}`}>
                    <PostMeta post={post} />
                    <Heading className={`font-heading font-semibold leading-tight tracking-tight group-hover:text-brand ${featured ? 'text-2xl sm:text-3xl' : 'text-xl'}`}>{title}</Heading>
                    {excerpt && <p className={`text-base leading-relaxed text-muted ${related ? 'line-clamp-2' : 'line-clamp-3'}`}>{excerpt}</p>}
                    <PostTags post={post} limit={3} />
                    <span className="mt-auto inline-flex min-h-[44px] items-center gap-2 pt-2 text-sm font-semibold text-brand">{t('blog.readMore')}<ArrowRightIcon className="h-4 w-4" aria-hidden="true" /></span>
                </div>
            </Link>
        </article>
    );
}
