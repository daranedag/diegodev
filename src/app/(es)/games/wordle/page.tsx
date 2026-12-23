import { publicPageMetadata } from '@/lib/site-metadata';
import { PageScreen } from '@/app/page-screen';
import { StructuredData } from '@/app/structured-data';
import { publicPageGraph } from '@/lib/structured-data.mjs';

export const metadata = publicPageMetadata('/games/wordle');

export default function Page() {
    return <><StructuredData data={publicPageGraph('/games/wordle')} /><PageScreen screen="wordle" /></>;
}
