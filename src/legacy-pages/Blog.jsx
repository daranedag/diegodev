import Header from '../components/Header';
import Footer from '../components/Footer';
import BlogList from '../components/Blog/BlogList';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';

/** @param {{isDark: boolean, toggleTheme: () => void, initialBlogPage?: {language: string, posts: Record<string, unknown>[], totalPages: number} | null}} props */
const Blog = ({ isDark, toggleTheme, initialBlogPage = null }) => {
    const { t, i18n } = useTranslation();
    return (
        <div className="flex min-h-screen w-full flex-col bg-canvas font-sans text-ink transition-colors duration-300">
            <Header isDark={isDark} toggleTheme={toggleTheme} />
            <main id="main-content" tabIndex={-1} className="flex-1">
                <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
                    <header className="mb-10 border-b border-line pb-8">
                        <h1 className="font-heading text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">{t('blog.title')}</h1>
                        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{t('blog.description')}</p>
                    </header>
                    <BlogList key={i18n.language} currentLanguage={i18n.language} initialBlogPage={initialBlogPage} />
                </div>
            </main>
            <Footer />
        </div>
    );
};
Blog.propTypes = { isDark: PropTypes.bool.isRequired, toggleTheme: PropTypes.func.isRequired, initialBlogPage: PropTypes.object };
export default Blog;
