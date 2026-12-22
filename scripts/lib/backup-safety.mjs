import { mkdtempSync, realpathSync, rmSync, rmdirSync, writeFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { rootCertificates } from 'node:tls';
import { fileURLToPath } from 'node:url';

export function outsideRepository(path, repository = fileURLToPath(new URL('../../', import.meta.url))) {
    const target = realpathSync(resolve(path));
    const repo = realpathSync(repository);
    const relativePath = relative(repo, target);
    if (!relativePath || (!isAbsolute(relativePath) && relativePath !== '..' && !relativePath.startsWith(`..${sep}`))) throw new Error('Backup destination and identity must be outside the repository');
    return target;
}

export function localRestoreConnection(value) {
    const url = new URL(value);
    if (!['postgres:', 'postgresql:'].includes(url.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) || !/^\/diegodev_restore_test(?:_[a-z0-9_]+)?$/.test(url.pathname) || !url.username) throw new Error('Restore requires a local, disposable diegodev_restore_test database');
    if (url.search || url.hash) throw new Error('Unexpected restore connection options');
    return url;
}

// The Windows libpq/OpenSSL distribution may not have access to the Windows
// certificate store. Use Node's bundled public CA roots as an explicit PEM.
export function backupRootCertificate(platform = process.platform) {
    if (platform !== 'win32') return { path: 'system', dispose() {} };
    const directory = mkdtempSync(join(tmpdir(), 'diegodev-neon-ca-'));
    const path = join(directory, 'roots.pem');
    const dispose = () => { rmSync(path, { force: true }); rmdirSync(directory); };
    try {
        writeFileSync(path, `${rootCertificates.join('\n')}\n`, { flag: 'wx', mode: 0o600 });
        return { path, dispose };
    } catch (error) { dispose(); throw error; }
}

export function postgresEnvironment(url, production, rootCertificate = 'system') {
    // Do not inherit PGHOSTADDR, PGSERVICE or other connection overrides.
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^PG/i.test(key)));
    return { ...env, PGHOST: url.hostname.replace(/^\[|\]$/g, ''), PGPORT: url.port || '5432', PGDATABASE: decodeURIComponent(url.pathname.slice(1)), PGUSER: decodeURIComponent(url.username), PGPASSWORD: decodeURIComponent(url.password), PGSSLMODE: production ? 'verify-full' : 'disable', ...(production ? { PGSSLROOTCERT: rootCertificate, PGCHANNELBINDING: 'require' } : {}) };
}

// Only return fixed, non-sensitive messages; PostgreSQL stderr can contain SQL,
// usernames, URLs and data values. Never echo the original diagnostic.
export function postgresFailureHint(stderr) {
    if (/permission denied \(0x[\da-f]+\/10013\)|socket.*permission denied|connection.*(?:timed out|refused|unreachable|permission denied)|timeout expired|could not translate host name|network is unreachable|no route to host/i.test(stderr)) return 'Network connection failed; check access to the database host and port 5432.';
    if (/password authentication failed|no password supplied|authentication failed|role .* does not exist/i.test(stderr)) return 'Database authentication failed; check the credentials or required database role.';
    if (/channel[_ ]binding/i.test(stderr)) return 'TLS channel binding failed; check SCRAM-SHA-256-PLUS support and client configuration.';
    if (/certificate|ssl error|sslmode|tls|ssl connection|root certificate/i.test(stderr)) return 'TLS verification failed; check trusted root certificates, server hostname and client configuration.';
    if (/permission denied|must be owner|insufficient privilege/i.test(stderr)) return 'Database object permissions are insufficient; check the role and affected schema before changing permissions.';
    if (/server version mismatch|aborting because of server version/i.test(stderr)) return 'PostgreSQL client/server version mismatch.';
    if (/quota|compute.*suspended|endpoint.*disabled/i.test(stderr)) return 'The database service reports a quota or availability problem.';
    return 'No recognized diagnostic category; investigate locally without sharing raw database errors.';
}
