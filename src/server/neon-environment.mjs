// These are public service URLs, not database connections or API credentials.
// Pin them to the verified Neon branches so a mis-scoped env variable fails closed.
const endpoints = {
    preview: 'ep-crimson-wave-b6nx0i2s',
    production: 'ep-gentle-dust-b6l5zsae',
};

/** @param {Record<string, string | undefined>} env */
export function validateNeonEnvironment(env) {
    const deployed = env.VERCEL === '1';
    const target = env.VERCEL_ENV;
    if (deployed && target !== 'preview' && target !== 'production' && target !== 'development') {
        throw new Error('Unknown Vercel environment');
    }
    const branch = deployed && target === 'production' ? 'production' : 'preview';
    if (env.NEON_BRANCH !== branch) throw new Error('Neon branch does not match deployment environment');

    const authUrl = env.NEON_AUTH_BASE_URL?.replace(/\/$/, '');
    const dataUrl = env.NEON_DATA_API_URL?.replace(/\/$/, '');
    const jwksUrl = env.NEON_AUTH_JWKS_URL;
    const cookieSecret = env.NEON_AUTH_COOKIE_SECRET;
    const endpoint = endpoints[branch];
    const expectedAuth = `https://${endpoint}.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth`;
    const expectedData = `https://${endpoint}.apirest.c-2.sa-east-1.aws.neon.tech/neondb/rest/v1`;
    if (authUrl !== expectedAuth || dataUrl !== expectedData || jwksUrl !== `${expectedAuth}/.well-known/jwks.json`) {
        throw new Error('Neon service URLs do not match deployment branch');
    }
    if (!cookieSecret || cookieSecret.length < 32) throw new Error('Incomplete Neon session configuration');
    return { authUrl, dataUrl, jwksUrl, cookieSecret };
}
