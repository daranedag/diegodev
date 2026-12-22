import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSite, evaluateImports, MAX_IMPORT_AGE_MS, productionConnection } from '../scripts/lib/production-monitor.mjs';
import { localRestoreConnection, outsideRepository, postgresEnvironment } from '../scripts/lib/backup-safety.mjs';

const now = Date.parse('2026-12-22T10:37:00Z');
const rows = () => [
    { source: 'mtgjson', format_slug: null, status: 'completed', cards_imported: 37020, finished_at: new Date(now - 1000) },
    ...['standard', 'modern', 'pauper'].map(format_slug => ({ source: 'mtgtop8', format_slug, status: 'completed', decks_imported: 100, finished_at: new Date(now - 1000) })),
];

test('all weekly import sources and formats must be fresh and nonempty', () => {
    assert.ok(evaluateImports(rows(), now).every(r => r.ok));
    assert.equal(evaluateImports(rows().slice(0, -1), now).at(-1).ok, false);
    for (const change of [{ status: 'failed' }, { cards_imported: 0 }, { finished_at: new Date(now - MAX_IMPORT_AGE_MS - 1) }, { finished_at: null }, { finished_at: new Date(now + 1000) }]) {
        const data = rows(); Object.assign(data[0], change);
        assert.equal(evaluateImports(data, now)[0].ok, false);
    }
});

test('availability requires the expected HTML and BFF JSON, not just HTTP 200', async () => {
    const fetcher = async url => url.endsWith('/api/health') ? Response.json({ status: 'ok', service: 'diegodev-bff' }) : new Response('<title>Diego Araneda</title>', { headers: { 'content-type': 'text/html' } });
    await assert.doesNotReject(checkSite(fetcher));
    await assert.rejects(checkSite(async () => new Response('unavailable', { status: 503 })), /503/);
    await assert.rejects(checkSite(async url => url.endsWith('/api/health') ? Response.json({ status: 'ok', service: 'other' }) : fetcher(url)), /unexpected/);
});

test('production connection cannot accidentally target preview; dump requires direct hostname', () => {
    const host = 'ep-gentle-dust-b6l5zsae.c-2.sa-east-1.aws.neon.tech';
    const direct = `postgresql://user:password@${host}/neondb`;
    const pooler = direct.replace('b6l5zsae.', 'b6l5zsae-pooler.');
    assert.equal(productionConnection(direct, { direct: true }).searchParams.get('sslmode'), 'verify-full');
    assert.doesNotThrow(() => productionConnection(pooler));
    assert.throws(() => productionConnection(pooler, { direct: true }));
    assert.throws(() => productionConnection(direct.replace(host, 'ep-preview.neon.tech')));
    assert.equal(productionConnection(`${direct}?host=other&dbname=wrong`).searchParams.has('host'), false);
    const env = postgresEnvironment(productionConnection(direct), true);
    assert.equal(env.PGHOST, host);
    assert.equal(env.PGSSLMODE, 'verify-full');
});

test('restore is restricted to a named disposable local database and backups cannot use the repo', () => {
    assert.doesNotThrow(() => localRestoreConnection('postgresql://tester:password@127.0.0.1/diegodev_restore_test'));
    assert.throws(() => localRestoreConnection('postgresql://tester:password@localhost/neondb'));
    assert.throws(() => localRestoreConnection('postgresql://tester:password@remote.neon.tech/diegodev_restore_test'));
    assert.throws(() => localRestoreConnection('postgresql://tester:password@localhost/diegodev_restore_test?host=other'));
    assert.throws(() => outsideRepository('.'));
});
