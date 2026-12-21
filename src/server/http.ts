import { ApiError } from './auth';
import { isJsonContentType } from '../lib/security-policy.mjs';

export function json(body: unknown, status = 200) {
    return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function readJson(request: Request, max = 1024 * 1024) {
    if (!isJsonContentType(request.headers.get('content-type'))) throw new ApiError(415, 'JSON required');
    if (Number(request.headers.get('content-length') || 0) > max) throw new ApiError(413, 'Request too large');
    const reader = request.body?.getReader();
    if (!reader) throw new ApiError(400, 'Request body required');
    const decoder = new TextDecoder();
    let length = 0, text = '';
    try {
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            length += value.byteLength;
            if (length > max) { await reader.cancel(); throw new ApiError(413, 'Request too large'); }
            text += decoder.decode(value, { stream: true });
        }
        return JSON.parse(text + decoder.decode());
    } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError(400, 'Invalid JSON');
    } finally { reader.releaseLock(); }
}

export function failure(error: unknown) {
    if (error instanceof ApiError) return json({ data: null, error: { message: error.message } }, error.status);
    console.error('BFF request failed', error instanceof Error ? error.name : 'UnknownError');
    return json({ data: null, error: { message: 'Service temporarily unavailable' } }, 503);
}
