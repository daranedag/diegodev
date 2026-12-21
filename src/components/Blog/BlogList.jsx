import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import BlogService from '../../services/BlogService';
import BlogCard from './BlogCard';
import { Button, LoadingState, Skeleton, Notice } from '../ui';

const BlogList = ({ currentLanguage = 'es' }) => {
    const { t } = useTranslation();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [reload, setReload] = useState(0);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(false);
        BlogService.getPosts({ language: currentLanguage, page: currentPage, limit: 6 })
            .then(result => {
                if (cancelled) return;
                setPosts(result.posts);
                setTotalPages(result.totalPages);
                if (currentPage > 0 && currentPage >= result.totalPages) setCurrentPage(Math.max(0, result.totalPages - 1));
            })
            .catch(err => { if (!cancelled) { console.error('Error fetching posts:', err); setError(true); } })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [currentLanguage, currentPage, reload]);

    const changePage = page => {
        setCurrentPage(page);
        document.getElementById('blog-articles')?.focus({ preventScroll: true });
        document.getElementById('blog-articles')?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    return (
        <section id="blog-articles" tabIndex={-1} aria-label={t('blog.title')}>
            {loading ? <LoadingState label={t('blog.loading')}>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }, (_, i) => <div key={i} className="ds-card overflow-hidden"><Skeleton className="aspect-video w-full rounded-none" /><div className="space-y-3 p-6"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-6 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></div></div>)}
                </div>
            </LoadingState> : error ? <div className="ds-card flex flex-col items-start gap-4 p-6"><Notice tone="danger">{t('blog.loadError')}</Notice><Button onClick={() => setReload(value => value + 1)}>{t('blog.reload')}</Button></div>
            : posts.length === 0 ? <div className="ds-card flex flex-col items-start gap-4 p-8"><p className="text-muted">{t('blog.noPosts')}</p><Button variant="secondary" onClick={() => setReload(value => value + 1)}>{t('blog.reload')}</Button></div>
            : <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">{posts.map((post, index) => <BlogCard key={post.id} post={post} featured={currentPage === 0 && index === 0} />)}</div>
                {totalPages > 1 && <nav aria-label={t('blog.pagination')} className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                    <Button variant="secondary" disabled={currentPage === 0} onClick={() => changePage(currentPage - 1)}><ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />{t('blog.previous')}</Button>
                    <span role="status" className="text-sm text-muted">{t('blog.page', { page: currentPage + 1, total: totalPages })}</span>
                    <Button variant="secondary" disabled={currentPage >= totalPages - 1} onClick={() => changePage(currentPage + 1)}>{t('blog.next')}<ChevronRightIcon className="h-4 w-4" aria-hidden="true" /></Button>
                </nav>}
            </>}
        </section>
    );
};
export default BlogList;
