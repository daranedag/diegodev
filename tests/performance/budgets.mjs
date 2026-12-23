// Provisional laboratory guardrails, not field CWV pass criteria. Byte caps
// are KiB converted to bytes; mobile emulation uses 4x CPU slowdown.
export const OBSERVATION_MS = 2500;
export const SAMPLE_COUNT = 3;
export const ROUTES = ['/', '/portfolio', '/blog', '/blog/articulo-e2e', '/cv'];
export const PROFILES = ['desktop-chromium', 'mobile-chromium'];
export const METRICS = ['ttfbMs', 'fcpMs', 'lcpMs', 'cls', 'longTaskBlockingMs', 'transferBytes', 'scriptBytes', 'requestCount', 'sessionReads', 'articleReads'];

export function budgets(profile, route) {
    const mobile = profile === 'mobile-chromium';
    return {
        ttfbMs: 1000, fcpMs: mobile ? 2500 : 1500, lcpMs: mobile ? 3500 : 2500,
        cls: 0.1, longTaskBlockingMs: mobile ? 400 : 200,
        transferBytes: 1536 * 1024, scriptBytes: 512 * 1024, requestCount: 100,
        sessionReads: 1, ...(route.startsWith('/blog/') ? { articleReads: 0 } : {}),
    };
}

export function median(values) {
    const valid = values.filter(value => typeof value === 'number' && Number.isFinite(value) && value >= 0).sort((a, b) => a - b);
    if (valid.length !== values.length || !valid.length) return null;
    const middle = Math.floor(valid.length / 2);
    return valid.length % 2 ? valid[middle] : (valid[middle - 1] + valid[middle]) / 2;
}

export function summarize(samples) {
    return PROFILES.flatMap(profile => ROUTES.map(route => {
        const matched = samples.filter(sample => sample.profile === profile && sample.route === route);
        const complete = matched.length === SAMPLE_COUNT;
        const metrics = Object.fromEntries(METRICS.map(metric => [metric, complete ? median(matched.map(sample => sample[metric])) : null]));
        const limits = budgets(profile, route);
        const warnings = complete ? Object.entries(limits).flatMap(([metric, limit]) => {
            const value = metrics[metric];
            return value === null || value > limit ? [{ metric, value, limit }] : [];
        }) : [{ metric: 'samples', value: matched.length, limit: SAMPLE_COUNT }];
        return { profile, route, samples: matched.length, metrics, limits, warnings };
    }));
}

// Alert only when a relative increase also exceeds an absolute noise floor.
// The request counts are exact, so any increase is useful diagnostic evidence.
const noiseFloor = { ttfbMs: 100, fcpMs: 150, lcpMs: 250, cls: 0.03, longTaskBlockingMs: 50, transferBytes: 32 * 1024, scriptBytes: 16 * 1024, requestCount: 3, sessionReads: 1, articleReads: 1 };
export function compareRows(baseline, candidate) {
    return candidate.flatMap(row => {
        const previous = baseline.find(item => item.profile === row.profile && item.route === row.route);
        if (!previous || previous.samples !== SAMPLE_COUNT || row.samples !== SAMPLE_COUNT) {
            return [{ profile: row.profile, route: row.route, metric: 'samples', before: previous?.samples ?? 0, after: row.samples, unavailable: true }];
        }
        return METRICS.flatMap(metric => {
            const before = previous.metrics[metric], after = row.metrics[metric];
            if (median([before, after]) === null) return [{ profile: row.profile, route: row.route, metric, before, after, unavailable: true }];
            if (after - before < noiseFloor[metric] || after <= before * 1.2) return [];
            return [{ profile: row.profile, route: row.route, metric, before, after }];
        });
    });
}
