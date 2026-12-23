'use client';

import type { ReactNode } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { usePageTheme } from './providers';

export function CommercialShell({ children }: { children: ReactNode }) {
    const theme = usePageTheme();
    return <div className="flex min-h-screen flex-col bg-canvas text-ink">
        <Header {...theme} />
        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-16 lg:px-12">{children}</main>
        <Footer />
    </div>;
}
