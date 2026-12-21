import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from '@/navigation';
import { format } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import BlogService from '../../services/BlogService';
import PropTypes from 'prop-types';
import { Button, LoadingState, Skeleton, Notice } from '../ui';

const BlogList = ({ currentLanguage = 'es' }) => {
    const { t, i18n } = useTranslation();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const locale = currentLanguage === 'es' ? es : enUS;
    const english = currentLanguage.startsWith('en');

    useEffect(() => {
        fetchPosts();
    }, [currentLanguage, currentPage]);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const result = await BlogService.getPosts({
                language: currentLanguage || i18n.language,
                page: currentPage,
                limit: 6
            });

            setPosts(result.posts);
            setTotalPages(result.totalPages);
            setError(null);
        } catch (err) {
            console.error('Error fetching posts:', err);
            setError(english ? 'Could not load blog posts.' : 'No pudimos cargar los artículos del blog.');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return format(date, 'MMMM dd, yyyy', { locale });
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (loading) {
        return <LoadingState label={english ? 'Loading articles' : 'Cargando artículos'}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({length: 6}, (_, i) => <div key={i} className="ds-card overflow-hidden"><Skeleton className="aspect-video w-full rounded-none" /><div className="p-6 space-y-3"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-6 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></div></div>)}
            </div>
        </LoadingState>;
    }
    if (error) {
        return <div className="max-w-lg mx-auto flex flex-col items-start gap-4 py-8">
            <Notice tone="danger">{error}</Notice>
            <Button onClick={fetchPosts}>{english ? 'Try again' : 'Intentar de nuevo'}</Button>
        </div>;
    }
    if (posts.length === 0) {
        return <div className="ds-card text-center py-12 px-4">
            <p className="text-muted mb-4">{t('blog.noPosts')}</p>
            <Button variant="secondary" onClick={fetchPosts}>{t('blog.reload')}</Button>
        </div>;
    }
    return (
        <div className="space-y-8">
            {/* Grid de posts */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {posts.map((post) => (
                    <article
                        key={post.id}
                        className="group ds-card ds-card--interactive overflow-hidden"
                    >
                        {/* Imagen de portada */}
                        {(post.cover_image_url || post.image) && (
                            <div className="aspect-video overflow-hidden">
                                <img
                                    src={post.cover_image_url || post.image}
                                    alt={post.blog_post_translations?.[0]?.title || post.title || 'Post image'}
                                    loading="lazy" decoding="async" className="w-full h-full object-cover"
                                />
                            </div>
                        )}

                        {/* Contenido del post */}
                        <div className="p-6">
                            {/* Fecha y tiempo de lectura */}
                            <div className="flex items-center justify-between text-sm text-muted mb-3">
                                <time dateTime={post.published_at || post.created_at}>
                                    {formatDate(post.published_at || post.created_at)}
                                </time>
                                {post.reading_time_minutes && (
                                    <span>
                                        {post.reading_time_minutes} min lectura
                                    </span>
                                )}
                            </div>

                            {/* Título - Adaptable a diferentes estructuras */}
                            <h2 className="text-xl font-bold text-ink mb-3 group-hover:text-brand transition-colors">
                                <Link to={`/blog/${post.slug}`}>
                                    {post.blog_post_translations?.[0]?.title || post.title || 'Sin título'}
                                </Link>
                            </h2>

                            {/* Excerpt - Adaptable a diferentes estructuras */}
                            {(post.blog_post_translations?.[0]?.excerpt || post.excerpt || post.description) && (
                                <p className="text-muted mb-4 line-clamp-3">
                                    {post.blog_post_translations?.[0]?.excerpt || post.excerpt || post.description}
                                </p>
                            )}

                            {/* Tags - Solo si existen */}
                            {post.blog_post_tags && post.blog_post_tags.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {post.blog_post_tags.slice(0, 3).map((tagRelation, index) => (
                                        <span
                                            key={index}
                                            className="inline-block px-3 py-1 text-xs font-medium bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full"
                                        >
                                            {tagRelation.blog_tags?.blog_tag_translations?.[0]?.name || `Tag ${index + 1}`}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {/* Enlace para leer más */}
                            <Link
                                to={`/blog/${post.slug}`}
                                className="inline-flex items-center text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium"
                            >
                                Leer más
                                <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </Link>

                            {/* Vistas */}
                            {post.views_count > 0 && (
                                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <span className="text-sm text-muted">
                                        {post.views_count} vistas
                                    </span>
                                </div>
                            )}
                        </div>
                    </article>
                ))}
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2 mt-12">
                    {/* Botón anterior */}
                    <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 0}
                        className="px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                        Anterior
                    </button>

                    {/* Números de página */}
                    {Array.from({ length: totalPages }, (_, i) => (
                        <button
                            key={i}
                            onClick={() => handlePageChange(i)}
                            className={`px-4 py-2 text-sm font-medium rounded-lg ${currentPage === i
                                ? 'bg-purple-600 text-white'
                                : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700'
                                }`}
                        >
                            {i + 1}
                        </button>
                    ))}

                    {/* Botón siguiente */}
                    <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages - 1}
                        className="px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                        Siguiente
                    </button>
                </div>
            )}
        </div>
    );
};

export default BlogList;