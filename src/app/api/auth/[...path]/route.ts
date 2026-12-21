import { getAuth, requireSameOrigin } from '@/server/auth';
import { failure, json } from '@/server/http';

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
        const result = await getAuth().handler().POST(request, context);
        result.headers.set('Cache-Control', 'no-store');
        return result;
    } catch (error) { return failure(error); }
}
