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
    return <div role="status" aria-busy="true" className="mx-auto flex min-h-80 max-w-5xl items-center justify-center rounded-ds-lg border border-line bg-panel p-8 text-muted">
        <span className="mr-3 h-6 w-6 ds-spinner" aria-hidden="true" />
        {i18n.language === 'en' ? 'Loading game…' : 'Cargando juego…'}
    </div>;
}
