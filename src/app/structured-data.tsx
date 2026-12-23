import { serializeJsonLd } from '@/lib/structured-data.mjs';

// Server component: JSON-LD is data, not executable script. No client effect.
export function StructuredData({ data }: { data: object | null }) {
    if (!data) return null;
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
