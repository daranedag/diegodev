import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../index.css';
import { Providers } from './providers';
import { SITE_ORIGIN } from '@/lib/site-policy.mjs';
import { defaultDescription, noIndex } from '@/lib/site-metadata';

export const metadata: Metadata = {
    title: 'Diego Araneda | diegui.dev',
    description: defaultDescription,
    metadataBase: new URL(SITE_ORIGIN),
    robots: noIndex,
    icons: { icon: '/favicon.png' },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
    return (
        <html lang="es" suppressHydrationWarning>
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <script src="/theme-init.js" />
            </head>
            <body className="font-sans antialiased"><Providers>{children}</Providers></body>
        </html>
    );
}
