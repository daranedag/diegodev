import type { MetadataRoute } from 'next';
import { PRIVATE_PATHS, SITE_ORIGIN } from '@/lib/site-policy.mjs';
import { siteIndexable } from '@/lib/site-metadata';

export default function robots(): MetadataRoute.Robots {
    if (!siteIndexable()) return { rules: { userAgent: '*', disallow: '/' } };
    return { rules: { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS }, sitemap: SITE_ORIGIN + '/sitemap.xml' };
}
