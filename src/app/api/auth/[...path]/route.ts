import { ApiError, getAuth, requireSameOrigin } from '@/server/auth';
import { failure, json, readJson } from '@/server/http';
import { validateSocialSignIn } from '@/lib/site-policy.mjs';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
type Context = { params: Promise<{ path: string[] }> };

export async function GET(request: Request, context: Context) {
    try {
        const path = (await context.params).path.join('/');
        if (path !== 'get-session') return json({ error: 'Not found' }, 404);
        const result = await getAuth().handler().GET(request, context);
        result.headers.set('Cache-Control', 'no-store');
        return result;
    } catch (error) { return failure(error); }
}
export async function POST(request: Request, context: Context) {
    try {
        requireSameOrigin(request);
        const path = (await context.params).path.join('/');
        if (!['sign-in/social', 'sign-out'].includes(path)) return json({ error: 'Not found' }, 404);
        if (path === 'sign-in/social') {
            const body = await readJson(request.clone(), 16 * 1024);
            if (!validateSocialSignIn(body, new URL(request.url).origin)) throw new ApiError(400, 'Unsupported sign-in request');
        }
        const result = await getAuth().handler().POST(request, context);
        result.headers.set('Cache-Control', 'no-store');
        return result;
    } catch (error) { return failure(error); }
}
