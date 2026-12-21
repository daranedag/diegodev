import { pipeline } from 'node:stream/promises';
import { parser } from 'stream-json';
import { pick } from 'stream-json/filters/pick.js';
import { streamObject } from 'stream-json/streamers/stream-object.js';

// Keep the MTGJSON import streaming; this helper has no database or network side effects.
export async function forEachMtgJsonEntry(source, onEntry) {
    await pipeline(
        source,
        parser.asStream(),
        pick.asStream({ filter: 'data' }),
        streamObject.asStream(),
        async (entries) => {
            for await (const pair of entries) {
                await onEntry(String(pair.key), pair.value);
            }
        },
    );
}
