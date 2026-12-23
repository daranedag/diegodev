import { test } from 'node:test';
import assert from 'node:assert/strict';
import { budgets, median, summarize, compareRows } from './performance/budgets.mjs';

test('performance medians require all three valid nonnegative measurements', () => {
    assert.equal(median([9, 2, 4]), 4);
    assert.equal(median([0, 0, 1]), 0);
    assert.equal(median([0, null, 3]), null);
    assert.equal(median([0, NaN, 3]), null);
    assert.equal(median([]), null);
});

test('relative comparisons ignore small timing fluctuations but report material increases', () => {
    const profile = 'desktop-chromium', route = '/blog/articulo-e2e';
    const row = { profile, route, samples: 3, metrics: budgets(profile, route) };
    const later = { ...row, metrics: { ...row.metrics, ttfbMs: 1050, lcpMs: 3200, articleReads: 1 } };
    assert.deepEqual(compareRows([row], [later]).map(warning => warning.metric), ['lcpMs', 'articleReads']);
    assert.equal(compareRows([], [later])[0].unavailable, true);
});

test('lab warnings detect exceeded limits, missing metrics and incomplete runs without inventing zeroes', () => {
    const profile = 'desktop-chromium', route = '/blog/articulo-e2e';
    const sample = { profile, route, ...budgets(profile, route), lcpMs: 3000, cls: null, articleReads: 1 };
    const complete = summarize([sample, sample, sample]).find(row => row.profile === profile && row.route === route);
    assert.equal(complete.metrics.lcpMs, 3000);
    assert.equal(complete.metrics.cls, null);
    assert.deepEqual(complete.warnings.map(warning => warning.metric), ['lcpMs', 'cls', 'articleReads']);
    const incomplete = summarize([sample]).find(row => row.profile === profile && row.route === route);
    assert.equal(incomplete.metrics.lcpMs, null);
    assert.equal(incomplete.warnings[0].metric, 'samples');
    assert.equal(summarize([]).length, 10);
});
