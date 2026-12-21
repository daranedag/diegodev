'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { usePageTheme } from './providers';

type ThemeProps = { isDark: boolean; toggleTheme: () => void };

function LoadingPage() {
    return <div className="min-h-screen bg-canvas" aria-busy="true">
        <div className="mx-auto max-w-5xl animate-pulse space-y-6 p-8 pt-24" aria-hidden="true">
            <div className="mx-auto h-10 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="mx-auto h-5 w-2/3 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-72 rounded-xl bg-gray-200 dark:bg-gray-800" />
        </div>
    </div>;
}

const screens = {
    home: dynamic<ThemeProps>(() => import('@/legacy-pages/Home')),
    bio: dynamic<ThemeProps>(() => import('@/legacy-pages/Bio')),
    cv: dynamic<ThemeProps>(() => import('@/legacy-pages/CV')),
    portfolio: dynamic<ThemeProps>(() => import('@/legacy-pages/Portfolio')),
    blog: dynamic<ThemeProps>(() => import('@/legacy-pages/Blog')),
    blogPost: dynamic<ThemeProps>(() => import('@/legacy-pages/BlogPost')),
    wordle: dynamic<ThemeProps>(() => import('@/legacy-pages/Wordle')),
    arrowCube: dynamic<ThemeProps>(() => import('@/legacy-pages/ArrowCube')),
    cryptogram: dynamic<ThemeProps>(() => import('@/legacy-pages/Cryptogram')),
    tantrix: dynamic<ThemeProps>(() => import('@/legacy-pages/Tantrix')),
    kanban: dynamic<ThemeProps>(() => import('@/legacy-pages/Kanban'), { ssr: false, loading: LoadingPage }),
    places: dynamic<ThemeProps>(() => import('@/legacy-pages/Places'), { ssr: false, loading: LoadingPage }),
    mtg: dynamic<ThemeProps>(() => import('@/legacy-pages/MtgAgent'), { ssr: false, loading: LoadingPage }),
    notFound: dynamic<ThemeProps>(() => import('@/legacy-pages/NotFound')),
};

type Screen = keyof typeof screens;
const privateTitles: Partial<Record<Screen, [string, string]>> = {
    kanban: ['Kanban', 'Kanban'],
    places: ['Mis lugares', 'My places'],
    mtg: ['Agente MTG', 'MTG Agent'],
};

export function PageScreen({ screen }: { screen: Screen }) {
    const theme = usePageTheme();
    const { enabled } = useAuth();
    const { i18n } = useTranslation();
    const english = i18n.language === 'en';
    const privateTitle = privateTitles[screen];
    if (privateTitle && !enabled) {
        return <div className="flex min-h-screen flex-col bg-canvas">
            <Header {...theme} />
            <main id="main-content" tabIndex={-1} className="flex flex-1 items-center justify-center px-6 py-16">
                <section className="max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-800">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{privateTitle[english ? 1 : 0]}</h1>
                    <p className="mt-4 text-gray-600 dark:text-gray-300">
                        {english ? 'This module will be available once the secure authentication and backend integration are complete.' : 'Este módulo estará disponible cuando se complete la integración de autenticación y backend seguro.'}
                    </p>
                    <Link href="/" className="mt-6 inline-flex rounded-lg bg-purple-600 px-5 py-2.5 font-medium text-white hover:bg-purple-700">
                        {english ? 'Back to home' : 'Volver al inicio'}
                    </Link>
                </section>
            </main>
            <Footer />
        </div>;
    }
    const Component = screens[screen];
    return <Component {...theme} />;
}
