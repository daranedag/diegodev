export const SITE_ORIGIN = 'https://www.diegui.dev';
export const MAX_IMPORT_AGE_MS = 9 * 24 * 60 * 60 * 1000;
const expected = [ ['mtgjson', null], ['mtgtop8', 'standard'], ['mtgtop8', 'modern'], ['mtgtop8', 'pauper'] ];

export function evaluateImports(rows, now = Date.now()) {
    return expected.map(([source, format]) => {
        const label = format ? `${source}/${format}` : source;
        const row = rows.find(r => r.source === source && r.format_slug === format);
        const finished = row?.finished_at ? new Date(row.finished_at).getTime() : NaN;
        const count = Number(source === 'mtgjson' ? row?.cards_imported : row?.decks_imported);
        const ok = row?.status === 'completed' && Number.isFinite(finished) && finished <= now && now - finished <= MAX_IMPORT_AGE_MS && count > 0;
        return { label, ok, status: row?.status ?? 'missing', finished: Number.isFinite(finished) ? new Date(finished).toISOString() : null, count: Number.isFinite(count) ? count : 0 };
    });
}

export async function checkSite(fetcher = fetch) {
    for (const path of ['/', '/api/health']) {
        const start = performance.now();
        const response = await fetcher(`${SITE_ORIGIN}${path}`, { redirect: 'error', signal: AbortSignal.timeout(15_000), cache: 'no-store' });
        if (response.status !== 200) throw new Error(`${path}: HTTP ${response.status}`);
        if (path === '/') {
            if (!response.headers.get('content-type')?.includes('text/html') || !(await response.text()).includes('Diego Araneda')) throw new Error('Homepage has unexpected content');
        } else {
            const result = await response.json();
            if (result?.status !== 'ok' || result?.service !== 'diegodev-bff') throw new Error('BFF health response has unexpected content');
        }
        console.log(`${path}: OK (${Math.round(performance.now() - start)} ms)`);
    }
}

export function productionConnection(value, { direct = false } = {}) {
    const url = new URL(value);
    const host = 'ep-gentle-dust-b6l5zsae.c-2.sa-east-1.aws.neon.tech';
    const pooler = host.replace('ep-gentle-dust-b6l5zsae.', 'ep-gentle-dust-b6l5zsae-pooler.');
    if (!['postgres:', 'postgresql:'].includes(url.protocol) || url.pathname !== '/neondb' || (url.hostname !== host && (direct || url.hostname !== pooler)) || (url.port && url.port !== '5432') || !url.username || !url.password) throw new Error('Expected the verified Neon production connection');
    // Prevent query-string connection options from overriding the pinned host/database.
    url.search = '';
    url.hash = '';
    url.searchParams.set('sslmode', 'verify-full');
    return url;
}
