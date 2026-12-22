// Shared by the browser and server. Bump after changes to analysis semantics.
export const ANALYSIS_CACHE_VERSION = 'mtg-agent-v4-card-identity';
export const ANALYSIS_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

/** @param {string} rawDecklist @param {string} formatSlug */
export async function getDeckHash(rawDecklist, formatSlug) {
    const normalized = rawDecklist.split('\n').map(line => line.trim().replace(/\s+/g, ' ')).filter(Boolean).join('\n');
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${ANALYSIS_CACHE_VERSION}\n${formatSlug}\n${normalized}`));
    return [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

/** @param {string | undefined | null} createdAt @param {number} [now] */
export function isFreshAnalysis(createdAt, now = Date.now()) {
    const timestamp = Date.parse(createdAt ?? '');
    return Number.isFinite(timestamp) && timestamp <= now && now - timestamp < ANALYSIS_CACHE_TTL_MS;
}
