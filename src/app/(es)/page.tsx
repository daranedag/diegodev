import { publicPageMetadata } from '@/lib/site-metadata';
import { PageScreen } from '@/app/page-screen';
import { StructuredData } from '@/app/structured-data';
import { publicPageGraph } from '@/lib/structured-data.mjs';
import portrait from '../../../assets/img/perfilNuevo-670.webp';

export const metadata = publicPageMetadata('/');

export default function Page() {
    return <><StructuredData data={publicPageGraph('/', { portrait: portrait.src })} /><PageScreen screen="home" /></>;
}
