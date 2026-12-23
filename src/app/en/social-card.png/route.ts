import { socialCard } from '@/app/social-card';
export const dynamic = 'force-static';
export function GET() { return socialCard('en'); }
