import { ServicesPage } from '@/app/commercial-pages';
import { publicPageMetadata } from '@/lib/site-metadata';
export const metadata = publicPageMetadata('/services', 'en');
export default function Page() { return <ServicesPage language="en" />; }
