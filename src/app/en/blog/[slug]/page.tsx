import { articleMetadata, BlogArticle } from '@/app/blog-pages';
export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) { return articleMetadata((await params).slug, 'en'); }
export default async function Page({ params }: Props) { return <BlogArticle slug={(await params).slug} language="en" />; }
