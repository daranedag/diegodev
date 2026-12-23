import { publicPageMetadata } from '@/lib/site-metadata';
import { BlogIndex } from '@/app/blog-index';
export const metadata = publicPageMetadata('/blog', 'en');
export const dynamic = 'force-dynamic';
export default function Page() { return <BlogIndex language="en" />; }
