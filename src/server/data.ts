import { anonymousToken, ApiError, requireToken } from './auth';
import { neonConfig } from './neon-config';
import { validateOperation } from './data-policy.mjs';

async function upstream(path: string, token: string, method: string, params: URLSearchParams, payload?: unknown, count = false, mutation = false) {
    const { dataUrl } = neonConfig();
    const response = await fetch(`${dataUrl}/${path}?${params}`, {
        method, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15_000),
        headers: {
            Authorization: `Bearer ${token}`, apikey: await anonymousToken(),
            Accept: 'application/json', 'Content-Type': 'application/json',
            ...(mutation || count ? { Prefer: [mutation && 'return=representation', count && 'count=exact'].filter(Boolean).join(',') } : {}),
        },
        ...(payload !== undefined ? { body: JSON.stringify(payload) } : {}),
    });
    if (!response.ok) {
        const status = response.status === 401 ? 401 : response.status === 403 ? 403 : response.status === 409 ? 409 : response.status < 500 ? 400 : 503;
        throw new ApiError(status, status === 403 ? 'Operation not permitted' : status === 409 ? 'Conflicting change' : status === 401 ? 'Invalid session' : 'Data operation failed');
    }
    const raw = await response.text();
    const data = raw ? JSON.parse(raw) : null;
    const total = response.headers.get('content-range')?.split('/').pop();
    return { data, count: total && /^\d+$/.test(total) ? Number(total) : null };
}

export async function executeDataOperation(resource: string, body: unknown) {
    let operation;
    try { operation = validateOperation(resource, body); }
    catch { throw new ApiError(400, 'Invalid or unsupported application operation'); }
    const token = operation.public ? await anonymousToken() : await requireToken();
    let payload = operation.payload;
    if (operation.owner) {
        const profile = await upstream('rpc/ensure_app_user', token, 'POST', new URLSearchParams(), {});
        if (!profile.data?.id || typeof profile.data.id !== 'string') throw new ApiError(403, 'Application identity unavailable');
        payload = { ...payload, user_id: profile.data.id };
    }
    const result = await upstream(operation.path, token, operation.method!, operation.params, payload, operation.count, operation.mutation);
    if (operation.mutation && (!Array.isArray(result.data) || result.data.length === 0)) throw new ApiError(404, 'Record unavailable');
    if (operation.single) {
        if (!Array.isArray(result.data) || result.data.length > 1 || (operation.single === 'single' && result.data.length !== 1)) throw new ApiError(404, 'Record unavailable');
        result.data = result.data[0] ?? null;
    }
    return { ...result, error: null };
}
