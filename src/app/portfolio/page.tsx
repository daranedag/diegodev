import { publicPageMetadata } from '@/lib/site-metadata';
import { PageScreen } from '@/app/page-screen';

export const metadata = publicPageMetadata('/portfolio');

export default function Page() {
    return <PageScreen screen="portfolio" />;
}
