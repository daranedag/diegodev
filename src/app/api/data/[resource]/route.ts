import { executeDataOperation } from '@/server/data';
import { requireSameOrigin } from '@/server/auth';
import { failure, json, readJson } from '@/server/http';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: Request, context: { params: Promise<{ resource: string }> }) {
    try {
        requireSameOrigin(request);
        const { resource } = await context.params;
        return json(await executeDataOperation(resource, await readJson(request)));
    } catch (error) { return failure(error); }
}
