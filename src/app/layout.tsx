import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../index.css';
import { Providers } from './providers';

export const metadata: Metadata = {
    title: 'Diego Araneda | diegui.dev',
    description: 'Portafolio, proyectos, artículos y herramientas de Diego Araneda.',
    robots: { index: false, follow: false },
    icons: { icon: '/favicon.png' },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
    return (
        <html lang="es" suppressHydrationWarning>
            <head><script src="/theme-init.js" /></head>
            <body className="font-sans antialiased"><Providers>{children}</Providers></body>
        </html>
    );
}
