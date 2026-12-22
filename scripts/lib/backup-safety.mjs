import { realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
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

export function postgresEnvironment(url, production) {
    // Do not inherit PGHOSTADDR, PGSERVICE or other connection overrides.
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^PG/i.test(key)));
    return { ...env, PGHOST: url.hostname.replace(/^\[|\]$/g, ''), PGPORT: url.port || '5432', PGDATABASE: decodeURIComponent(url.pathname.slice(1)), PGUSER: decodeURIComponent(url.username), PGPASSWORD: decodeURIComponent(url.password), PGSSLMODE: production ? 'verify-full' : 'disable', ...(production ? { PGSSLROOTCERT: 'system', PGCHANNELBINDING: 'require' } : {}) };
}
