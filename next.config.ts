import type { NextConfig } from 'next';
import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { isIndexable, PRIVATE_PATHS, previewPageRedirects, productionPageRedirects } from './src/lib/site-policy.mjs';
import { securityHeaders } from './src/lib/security-policy.mjs';

// Local preview values override old environment values; never put secrets in nextConfig.env.
const localFile = '.env.neon-preview.local';
if (process.env.VERCEL !== '1' && existsSync(localFile)) {
    const local = parseEnv(readFileSync(localFile, 'utf8'));
    for (const key of ['NEON_BRANCH', 'NEON_AUTH_BASE_URL', 'NEON_DATA_API_URL', 'NEON_AUTH_JWKS_URL', 'NEON_AUTH_COOKIE_SECRET']) {
        if (local[key]) process.env[key] = local[key];
        else delete process.env[key];
    }
}

const legacyRoutes = [
    ['/pages/Bio.jsx', '/bio'],
    ['/pages/CV.jsx', '/cv'],
    ['/pages/Portfolio.jsx', '/portfolio'],
    ['/pages/Blog.jsx', '/blog'],
    ['/pages/blog/:slug', '/blog/:slug'],
];

const nextConfig: NextConfig = {
    reactStrictMode: true,
    poweredByHeader: false,
    outputFileTracingExcludes: { '/*': ['.env.neon-preview.local', '.env.neon.local', '.env.neon-migration.local'] },
    async headers() {
        const noIndex = { key: 'X-Robots-Tag', value: 'noindex, nofollow' };
        return [
            {
                source: '/:path*',
                headers: [
                    ...securityHeaders(process.env),
                    ...(!isIndexable(process.env) ? [noIndex] : []),
                ],
            },
            ...PRIVATE_PATHS.map(path => ({ source: `${path}/:path*`, headers: [noIndex, { key: 'Cache-Control', value: 'private, no-store' }] })),
        ];
    },
    async redirects() {
        return [
            ...productionPageRedirects(process.env),
            ...previewPageRedirects(process.env),
            ...legacyRoutes.map(([source, destination]) => ({ source, destination, permanent: true })),
        ];
    },
    async rewrites() {
        return ['privacidad', 'condiciones-del-servicio', 'eliminacion-de-datos'].map(path => ({
            source: `/${path}`,
            destination: `/${path}/index.html`,
        }));
    },
};

export default nextConfig;
