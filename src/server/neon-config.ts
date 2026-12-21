export function neonConfig() {
    const env = process.env;
    if (env.NEON_BRANCH !== 'preview') throw new Error('Neon preview is not configured');
    const authUrl = env.NEON_AUTH_BASE_URL;
    const dataUrl = env.NEON_DATA_API_URL;
    const jwksUrl = env.NEON_AUTH_JWKS_URL;
    const cookieSecret = env.NEON_AUTH_COOKIE_SECRET;
    if (!authUrl || !dataUrl || !jwksUrl || !cookieSecret || cookieSecret.length < 32) {
        throw new Error('Incomplete Neon preview configuration');
    }
    for (const url of [authUrl, dataUrl, jwksUrl]) {
        const parsed = new URL(url);
        if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.neon.tech') || parsed.username || parsed.password) throw new Error('Invalid Neon URL');
    }
    if (new URL(jwksUrl).origin !== new URL(authUrl).origin) throw new Error('Invalid Neon JWKS URL');
    return { authUrl: authUrl.replace(/\/$/, ''), dataUrl: dataUrl.replace(/\/$/, ''), jwksUrl, cookieSecret };
}
