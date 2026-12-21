'use client';

import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';

const subscribe = () => () => {};
const browserSnapshot = () => true;
const serverSnapshot = () => false;

export default function BrowserGame({ children }) {
    const mounted = useSyncExternalStore(subscribe, browserSnapshot, serverSnapshot);
    const { i18n } = useTranslation();
    if (mounted) return children;
    return <div role="status" aria-busy="true" className="mx-auto flex min-h-80 max-w-5xl items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
        <span className="mr-3 h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-purple-600" aria-hidden="true" />
        {i18n.language === 'en' ? 'Loading game…' : 'Cargando juego…'}
    </div>;
}
