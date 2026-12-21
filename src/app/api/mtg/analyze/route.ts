import { analyzeDeckForConfig } from '../../../../../backend/lib/analyze-deck';
import { requireSameOrigin, requireToken } from '@/server/auth';
import { readJson, failure } from '@/server/http';
import { neonConfig } from '@/server/neon-config';

export const runtime = 'nodejs';
export const maxDuration = 120;

export async function POST(request: Request) {
    try {
        requireSameOrigin(request);
        const token = await requireToken();
        const body = await readJson(request, 64 * 1024);
        const internal = new Request(request.url, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const result = await analyzeDeckForConfig(internal, neonConfig());
        const headers = new Headers(result.headers);
        headers.set('Cache-Control', 'no-store');
        return new Response(result.body, { status: result.status, headers });
    } catch (error) {
        return failure(error);
    }
}
