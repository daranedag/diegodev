import { checkSite, evaluateImports, productionConnection } from './lib/production-monitor.mjs';
import { setTimeout as sleep } from 'node:timers/promises';

async function monitorSite() {
    for (let attempt = 1; attempt <= 3; attempt++) {
        try { await checkSite(); return; }
        catch (error) {
            console.error(`Availability attempt ${attempt}: ${error.message}`);
            if (attempt === 3) throw new Error('Availability check failed after three attempts');
            await sleep(3000);
        }
    }
}

async function monitorImports() {
    const { default: pg } = await import('pg');
    const connectionString = productionConnection(process.env.NEON_DATABASE_URL).toString();
    const client = new pg.Client({ connectionString, connectionTimeoutMillis: 15_000, query_timeout: 15_000 });
    try {
        await client.connect();
        await client.query('BEGIN READ ONLY');
        await client.query('SET LOCAL statement_timeout = 10000');
        const { rows } = await client.query(`SELECT DISTINCT ON (source, format_slug)
            source, format_slug, status, finished_at, cards_imported, decks_imported
            FROM public.mtg_ingestion_runs WHERE source IN ('mtgjson', 'mtgtop8')
            ORDER BY source, format_slug, run_at DESC NULLS LAST, id DESC`);
        await client.query('COMMIT');
        const checks = evaluateImports(rows);
        for (const check of checks) console.log(`${check.label}: ${check.ok ? 'OK' : 'ALERT'} | ${check.status} | ${check.finished ?? 'no completion'} | ${check.count} records`);
        if (checks.some(c => !c.ok)) throw new Error('Missing, failed, empty or stale MTG import');
    } finally { await client.end().catch(() => {}); }
}

try {
    const mode = process.argv[2];
    if (mode === 'site') await monitorSite();
    else if (mode === 'imports') await monitorImports();
    else throw new Error('Specify site or imports');
} catch {
    // Never include a raw connection error or URL in a public Actions log.
    console.error('Production monitor failed. Review the endpoint/import summary and database connectivity.');
    process.exitCode = 1;
}
