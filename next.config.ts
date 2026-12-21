import type { NextConfig } from 'next';
import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

// Local preview values override old environment values; never put secrets in nextConfig.env.
const localFile = '.env.neon-preview.local';
if (existsSync(localFile)) {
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
    async redirects() {
        return legacyRoutes.map(([source, destination]) => ({ source, destination, permanent: true }));
    },
    async rewrites() {
        return ['privacidad', 'condiciones-del-servicio', 'eliminacion-de-datos'].map(path => ({
            source: `/${path}`,
            destination: `/${path}/index.html`,
        }));
    },
};

export default nextConfig;
