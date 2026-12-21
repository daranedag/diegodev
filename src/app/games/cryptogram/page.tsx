import { publicPageMetadata } from '@/lib/site-metadata';
import { PageScreen } from '@/app/page-screen';

export const metadata = publicPageMetadata('/games/cryptogram');

export default function Page() {
    return <PageScreen screen="cryptogram" />;
}
