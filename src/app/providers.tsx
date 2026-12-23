'use client';

import { createInstance } from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import es from '@/locales/es.json';
import en from '@/locales/en.json';
import { usePathname } from 'next/navigation';
import { isPrivatePage } from '@/lib/site-policy.mjs';

type Theme = { isDark: boolean; toggleTheme: () => void };
const ThemeContext = createContext<Theme | null>(null);

export function usePageTheme(): Theme {
    const theme = useContext(ThemeContext);
    if (!theme) throw new Error('Missing theme provider');
    return theme;
}

export function Providers({ children, language }: { children: ReactNode; language: 'es' | 'en' }) {
    const theme = useTheme();
    const pathname = usePathname() || '/';
    const privatePage = isPrivatePage(pathname);
    const [i18n] = useState(() => {
        const instance = createInstance();
        void instance.use(initReactI18next).init({
            resources: { es: { translation: es }, en: { translation: en } },
            lng: language, fallbackLng: 'es', supportedLngs: ['es', 'en'],
            initAsync: false, interpolation: { escapeValue: false },
            react: { useSuspense: false },
        });
        return instance;
    });

    useEffect(() => {
        const persist = (language: string) => {
            const normalized = language.startsWith('en') ? 'en' : 'es';
            document.documentElement.lang = normalized;
            try { localStorage.setItem('i18nextLng', normalized); } catch { /* storage unavailable */ }
        };
        let saved: string | null = null;
        try { saved = localStorage.getItem('i18nextLng'); } catch { /* storage unavailable */ }
        i18n.on('languageChanged', persist);
        // Public URLs are authoritative; stored/browser preferences apply only
        // to private tools, whose URLs and login callbacks remain unchanged.
        const desired = privatePage ? ((saved || navigator.language).startsWith('en') ? 'en' : 'es') : language;
        if (i18n.language !== desired) void i18n.changeLanguage(desired);
        else persist(desired);
        return () => { i18n.off('languageChanged', persist); };
    }, [i18n, language, privatePage]);

    return (
        <I18nextProvider i18n={i18n}>
            <ThemeContext.Provider value={theme}>
                <AuthProvider>{children}</AuthProvider>
            </ThemeContext.Provider>
        </I18nextProvider>
    );
}
