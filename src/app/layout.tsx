import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter, Space_Grotesk } from 'next/font/google';
import '../index.css';
import { Providers } from './providers';
import { SITE_ORIGIN } from '@/lib/site-policy.mjs';
import { defaultDescription, noIndex } from '@/lib/site-metadata';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap' });

export const metadata: Metadata = {
    title: 'Diego Araneda | diegui.dev',
    description: defaultDescription,
    metadataBase: new URL(SITE_ORIGIN),
    authors: [{ name: 'Diego Araneda', url: '/bio' }],
    robots: noIndex,
    icons: { icon: '/favicon.png' },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
    return (
        <html lang="es" className={`${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
            <head>
                <script src="/theme-init.js" />
            </head>
            <body className="font-sans antialiased"><Providers>{children}</Providers></body>
        </html>
    );
}
