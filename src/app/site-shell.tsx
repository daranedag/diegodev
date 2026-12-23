import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter, Space_Grotesk } from 'next/font/google';
import '../index.css';
import { Providers } from './providers';
import { SITE_ORIGIN } from '@/lib/site-policy.mjs';
import { defaultDescription, noIndex, type SiteLanguage } from '@/lib/site-metadata';
import { EN_PUBLIC_PAGES } from '@/lib/site-policy.mjs';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap' });

export const shellMetadata = (language: SiteLanguage): Metadata => ({
    title: 'Diego Araneda | diegui.dev',
    description: language === 'en' ? EN_PUBLIC_PAGES['/'][1] : defaultDescription,
    metadataBase: new URL(SITE_ORIGIN),
    authors: [{ name: 'Diego Araneda', url: language === 'en' ? '/en/bio' : '/bio' }],
    robots: noIndex,
    icons: { icon: '/favicon.png' },
});

export function SiteShell({ children, language }: Readonly<{ children: ReactNode; language: SiteLanguage }>) {
    return (
        <html lang={language} className={`${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
            <head>
                <script src="/theme-init.js" />
            </head>
            <body className="font-sans antialiased"><Providers language={language}>{children}</Providers></body>
        </html>
    );
}
