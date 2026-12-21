export const dynamic = 'force-dynamic';

export function GET() {
    return Response.json(
        { status: 'ok', service: 'diegodev-bff' },
        { headers: { 'Cache-Control': 'no-store' } },
    );
}
