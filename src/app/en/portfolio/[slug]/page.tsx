import { CasePage, caseParams, commercialCaseMetadata } from '@/app/commercial-pages';
export const dynamicParams = false;
export const generateStaticParams = caseParams;
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) { return commercialCaseMetadata((await params).slug, 'en'); }
export default async function Page({ params }: Props) { return <CasePage slug={(await params).slug} language="en" />; }
