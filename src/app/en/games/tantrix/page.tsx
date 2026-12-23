import { publicPageMetadata } from '@/lib/site-metadata';
import { PageScreen } from '@/app/page-screen';
import { StructuredData } from '@/app/structured-data';
import { publicPageGraph } from '@/lib/structured-data.mjs';
export const metadata = publicPageMetadata('/games/tantrix', 'en');
export default function Page() {
    return <><StructuredData data={publicPageGraph('/games/tantrix', { language: 'en' })} /><PageScreen screen="tantrix" /></>;
}
