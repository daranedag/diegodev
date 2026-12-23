import { createNeonAuth } from '@neon/neon-js/auth/next/server';
import { createAuthClient } from '@neon/neon-js/auth';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { neonConfig } from './neon-config';

let instance: ReturnType<typeof createNeonAuth> | undefined;
let keys: ReturnType<typeof createRemoteJWKSet> | undefined;
let anon: { token: string; expiresAt: number } | undefined;
let pendingAnon: Promise<string> | undefined;

export function getAuth() {
    const { authUrl, cookieSecret } = neonConfig();
    return instance ??= createNeonAuth({ baseUrl: authUrl, cookies: { secret: cookieSecret, sessionDataTtl: 60 } });
}

export async function anonymousToken() {
    if (anon && anon.expiresAt > Date.now()) return anon.token;
    // Multiple public queries on a cold instance share one anonymous token
    // request. Never share or cache authenticated users' tokens here.
    return pendingAnon ??= fetchAnonymousToken().finally(() => { pendingAnon = undefined; });
}

async function fetchAnonymousToken() {
    const { authUrl } = neonConfig();
    const client = createAuthClient(authUrl) as unknown as { getAnonymousToken(): Promise<{ data?: { token: string }; error?: unknown }> };
    const { data, error } = await client.getAnonymousToken();
    if (error || !data?.token) throw new Error('Neon public token unavailable');
    anon = { token: data.token, expiresAt: Date.now() + 5 * 60_000 };
    return anon.token;
}

export class ApiError extends Error {
    constructor(public status: number, message: string) { super(message); }
}

export async function requireToken() {
    const auth = getAuth();
    const { data: session, error: sessionError } = await auth.getSession();
    if (sessionError || !session?.user?.id) throw new ApiError(401, 'Authentication required');
    const tokenMethod = auth.token as () => Promise<{ data?: { token: string }; error?: unknown }>;
    const { data, error } = await tokenMethod();
    if (error || !data?.token) throw new ApiError(401, 'Invalid or expired session');
    const { authUrl, jwksUrl } = neonConfig();
    keys ??= createRemoteJWKSet(new URL(jwksUrl));
    try {
        const { payload } = await jwtVerify(data.token, keys, { issuer: [authUrl, new URL(authUrl).origin] });
        if (payload.sub !== session.user.id) throw new Error('Subject mismatch');
    } catch { throw new ApiError(401, 'Invalid or expired session'); }
    return data.token;
}

export function requireSameOrigin(request: Request) {
    const origin = request.headers.get('origin');
    // Cookie-authenticated mutations are only accepted from the app origin.
    if (!origin || origin !== new URL(request.url).origin) throw new ApiError(403, 'Invalid request origin');
}
