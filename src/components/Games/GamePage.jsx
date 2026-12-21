import Header from '../Header';
import Footer from '../Footer';
import BrowserGame from './BrowserGame';
import { useTranslation } from 'react-i18next';
import { InformationCircleIcon } from '@heroicons/react/24/outline';

// Shared presentation for the existing games. Rules, boards and persistence stay inside each game.
export default function GamePage({ isDark, toggleTheme, namespace, children, wide = false }) {
    const { t } = useTranslation();
    return (
        <div className="flex min-h-screen w-full flex-col bg-canvas font-sans text-ink transition-colors duration-300">
            <Header isDark={isDark} toggleTheme={toggleTheme} />
            <main id="main-content" tabIndex={-1} className="flex-1">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
                    <header className={`mx-auto mb-6 ${wide ? 'max-w-6xl' : 'max-w-5xl'}`}>
                        <h1 className="font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">{t(namespace + '.titleStart')} {t(namespace + '.titleAccent')}</h1>
                        <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted sm:text-lg">{t(namespace + '.subtitle')}</p>
                    </header>
                    <div className={`mx-auto min-w-0 ${wide ? 'max-w-6xl' : 'max-w-5xl'}`}>
                        <BrowserGame>{children}</BrowserGame>
                        <div className="mt-5 flex items-start gap-3 rounded-ds-md border border-line bg-panel p-4 text-sm leading-relaxed text-muted">
                            <InformationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                            <p>{t(namespace + '.howToPlay')}</p>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
