import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { checkSite, evaluateImports, MAX_IMPORT_AGE_MS, productionConnection } from '../scripts/lib/production-monitor.mjs';
import { localRestoreConnection, outsideRepository, postgresEnvironment, postgresFailureHint, backupRootCertificate } from '../scripts/lib/backup-safety.mjs';
import { managedArchives, markVerified, pruneVerified, retentionPlan } from '../scripts/lib/backup-retention.mjs';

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

test('backup diagnostics classify errors without exposing credentials, SQL or object names', () => {
    assert.match(postgresFailureHint('connection to server failed: Permission denied (0x0000271D/10013)'), /Network connection failed/);
    assert.match(postgresFailureHint('password authentication failed for user "private-user"'), /authentication failed/);
    assert.match(postgresFailureHint('SSL error: certificate verify failed'), /TLS verification/);
    assert.match(postgresFailureHint('channel binding required, but server did not offer it'), /TLS channel binding/);
    assert.match(postgresFailureHint('ERROR: permission denied for table private_table'), /object permissions/);
    assert.doesNotMatch(postgresFailureHint('ERROR: permission denied for table private_table'), /private_table/);
    assert.doesNotMatch(postgresFailureHint('unrecognized error with secret password and SQL'), /secret password/);
});

test('Windows backup uses a temporary CA bundle without weakening TLS or channel binding', () => {
    const root = backupRootCertificate('win32');
    try {
        assert.match(readFileSync(root.path, 'utf8'), /-----BEGIN CERTIFICATE-----/);
        const env = postgresEnvironment(new URL('postgresql://user:password@localhost/database'), true, root.path);
        assert.equal(env.PGSSLROOTCERT, root.path);
        assert.equal(env.PGSSLMODE, 'verify-full');
        assert.equal(env.PGCHANNELBINDING, 'require');
        assert.equal(backupRootCertificate('linux').path, 'system');
    } finally { root.dispose(); }
    assert.equal(existsSync(root.path), false);
});

test('retention keeps seven successful dates and four previous distinct weeks', () => {
    const archive = date => ({ date: new Date(date), name: date });
    const dates = [...Array.from({ length: 14 }, (_, index) => `2026-12-${String(28 - index).padStart(2, '0')}T12:00:00Z`),
        '2026-12-09T12:00:00Z', '2026-12-02T12:00:00Z', '2026-11-25T12:00:00Z', '2026-11-18T12:00:00Z', '2026-11-11T12:00:00Z'];
    const plan = retentionPlan(dates.map(archive));
    assert.equal(plan.keep.length, 11);
    assert.ok(plan.keep.some(a => a.name === dates[0]));
    assert.ok(plan.remove.some(a => a.name === dates.at(-1)));
});

test('retention never deletes manual, unverified, invalid or unrelated files', () => {
    const directory = mkdtempSync(join(tmpdir(), 'diegodev-retention-test-'));
    const name = day => `diegodev-2026-12-${String(day).padStart(2, '0')}T12-00-00-000Z-00000000-0000-0000-0000-000000000001.dump.age`;
    const manual = name(1), invalid = name(2), unrelated = 'unrelated.txt';
    const names = [manual, invalid, unrelated];
    try {
        for (const file of names) writeFileSync(join(directory, file), 'fixture');
        const marker = invalid + '.verified.json';
        writeFileSync(join(directory, marker), '{"archive":"wrong"}'); names.push(marker);
        for (let day = 10; day <= 28; day++) {
            const file = name(day);
            writeFileSync(join(directory, file), 'fixture'); names.push(file);
            markVerified(directory, file); names.push(file + '.verified.json');
        }
        assert.equal(managedArchives(directory).length, 19);
        assert.throws(() => pruneVerified(directory, manual), /Fresh verified backup missing/);
        const result = pruneVerified(directory, name(28));
        assert.ok(result.removed > 0);
        for (const file of [manual, invalid, unrelated, marker, name(28)]) assert.ok(existsSync(join(directory, file)));
        assert.equal(managedArchives(directory).length, result.kept);
    } finally {
        for (const file of names) if (existsSync(join(directory, file))) unlinkSync(join(directory, file));
        rmdirSync(directory);
    }
});
