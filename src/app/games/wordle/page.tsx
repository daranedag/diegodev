import { publicPageMetadata } from '@/lib/site-metadata';
import { PageScreen } from '@/app/page-screen';

export const metadata = publicPageMetadata('/games/wordle');

export default function Page() {
    return <PageScreen screen="wordle" />;
}
