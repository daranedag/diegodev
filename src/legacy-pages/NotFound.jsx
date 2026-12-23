import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { HomeIcon } from '@heroicons/react/24/outline';
import { Link } from '@/navigation';

const NotFound = ({ isDark, toggleTheme }) => {
    const { t } = useTranslation();

    return (
        <div className="flex min-h-screen w-full flex-col bg-canvas font-sans text-ink transition-colors duration-300">
            <Header isDark={isDark} toggleTheme={toggleTheme} alternateAvailable={false} />
            <main id="main-content" tabIndex={-1} className="flex-1 flex items-center justify-center">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
                    <div className="max-w-md mx-auto text-center">
                        <span className="text-9xl font-bold text-brand">404</span>
                        <h1 className="mt-4 text-4xl sm:text-5xl font-bold tracking-tight text-on-surface-light dark:text-on-surface-dark">
                            {t('notfound.title')}
                        </h1>
                        <p className="mt-4 text-lg text-on-surface-variant-light dark:text-on-surface-variant-dark">
                            {t('notfound.message')}
                        </p>
                        <span className="mt-4 text-sm text-muted">
                            {t('notfound.disclaimer')}
                        </span>
                        <div className="mt-10">
                            <Link className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-3 text-base font-medium text-white shadow-sm hover:bg-primary-variant focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-background-dark" to="/">
                                <HomeIcon className="mr-2 h-5 w-5" aria-hidden="true" />
                                {t('notfound.home')}
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
NotFound.propTypes = {
    isDark: PropTypes.bool.isRequired,
    toggleTheme: PropTypes.func.isRequired,
};
export default NotFound;
