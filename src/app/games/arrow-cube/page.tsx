import { publicPageMetadata } from '@/lib/site-metadata';
import { PageScreen } from '@/app/page-screen';

export const metadata = publicPageMetadata('/games/arrow-cube');

export default function Page() {
    return <PageScreen screen="arrowCube" />;
}
