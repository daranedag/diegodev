import type { Metadata } from 'next';
import { PageScreen } from '@/app/page-screen';

export const metadata: Metadata = { title: 'Portafolio | diegui.dev' };

export default function Page() {
    return <PageScreen screen="portfolio" />;
}
