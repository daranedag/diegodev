import { notFound } from 'next/navigation';
import DesignSystemPreview from './preview';

export const metadata = { title: 'Sistema de diseño | diegui.dev', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function DesignSystemPage() {
    // Internal preview, never exposed by a production deployment without preview configuration.
    if (process.env.NODE_ENV !== 'development' && process.env.NEON_BRANCH !== 'preview') notFound();
    return <DesignSystemPreview />;
}
