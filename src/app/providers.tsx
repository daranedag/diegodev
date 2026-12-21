'use client';

import { createInstance } from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import es from '@/locales/es.json';
import en from '@/locales/en.json';

type Theme = { isDark: boolean; toggleTheme: () => void };
const ThemeContext = createContext<Theme | null>(null);

export function usePageTheme(): Theme {
    const theme = useContext(ThemeContext);
    if (!theme) throw new Error('Missing theme provider');
    return theme;
}

export function Providers({ children }: { children: ReactNode }) {
    const theme = useTheme();
    const [i18n] = useState(() => {
        const instance = createInstance();
        void instance.use(initReactI18next).init({
            resources: { es: { translation: es }, en: { translation: en } },
            lng: 'es', fallbackLng: 'es', supportedLngs: ['es', 'en'],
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
        void i18n.changeLanguage((saved || navigator.language).startsWith('en') ? 'en' : 'es');
        return () => { i18n.off('languageChanged', persist); };
    }, [i18n]);

    return (
        <I18nextProvider i18n={i18n}>
            <ThemeContext.Provider value={theme}>
                <AuthProvider>{children}</AuthProvider>
            </ThemeContext.Provider>
        </I18nextProvider>
    );
}
