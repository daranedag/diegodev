import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { forEachMtgJsonEntry } from '../scripts/lib/mtg-json-stream.mjs';
import { assertMarketRowsReady } from '../scripts/lib/mtg-market-quality.mjs';

test('MTGJSON importer streams only data entries, including split UTF-8 characters', async () => {
    const payload = Buffer.from(JSON.stringify({ meta: { ignored: true }, data: {
        first: { name: 'Dragón', prices: [1, 2] }, second: { name: 'Ángel', prices: [3] },
    } }));
    const chunks = Array.from(payload, byte => Buffer.from([byte]));
    const entries = [];
    await forEachMtgJsonEntry(Readable.from(chunks), async (key, value) => { entries.push([key, value]); });
    assert.deepEqual(entries, [
        ['first', { name: 'Dragón', prices: [1, 2] }], ['second', { name: 'Ángel', prices: [3] }],
    ]);
});

test('MTGJSON importer propagates consumer errors', async () => {
    const source = Readable.from(['{"data":{"first":{"price":1}}}']);
    await assert.rejects(forEachMtgJsonEntry(source, async () => { throw new Error('test consumer error'); }), /test consumer error/);
});

test('MTGJSON market refresh rejects empty and entirely unpriced data', () => {
    assert.throws(() => assertMarketRowsReady([]), /no cards/);
    assert.throws(() => assertMarketRowsReady([{ cardkingdom_price_usd: null, tcgplayer_price_usd: null }]), /no valid prices/);
    assert.throws(() => assertMarketRowsReady([{ cardkingdom_price_usd: NaN, tcgplayer_price_usd: -1 }]), /no valid prices/);
    assert.doesNotThrow(() => assertMarketRowsReady([{ cardkingdom_price_usd: null, tcgplayer_price_usd: 0.25 }]));
});
