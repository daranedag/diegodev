import type { Metadata } from 'next';
import { PageScreen } from '@/app/page-screen';

export const metadata: Metadata = { title: 'Agente MTG | diegui.dev' , robots: { index: false, follow: false } };

export default function Page() {
    return <PageScreen screen="mtg" />;
}
