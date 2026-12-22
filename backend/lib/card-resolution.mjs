export function normalizeCardName(name) {
    return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/** @typedef {{ oracle_id: string, name: string, type_line?: string, legalities?: Record<string, string> }} CardIdentity */

/** @param {CardIdentity | undefined} card */
function isToken(card) {
    return /^token\b/i.test(card?.type_line ?? '');
}

/** @param {CardIdentity | undefined} card @param {Set<string>} legalOracleIds @param {string} formatSlug */
export function isCardLegal(card, legalOracleIds, formatSlug) {
    if (!card || isToken(card)) return false;
    return legalOracleIds.has(card.oracle_id) || card.legalities?.[formatSlug] === 'legal';
}

/**
 * Resolve one playable identity per name. A token or other nonlegal record
 * sharing a name cannot override a legal card, regardless of DB row order.
 * @template {CardIdentity} T
 * @param {Map<string, T>} cardMap
 * @param {T} card
 * @param {Set<string>} legalOracleIds
 * @param {string} formatSlug
 */
export function addCardCandidate(cardMap, card, legalOracleIds, formatSlug) {
    const name = normalizeCardName(card.name);
    const existing = cardMap.get(name);
    const rank = (/** @type {CardIdentity} */ candidate) => isCardLegal(candidate, legalOracleIds, formatSlug) ? 2 : isToken(candidate) ? 0 : 1;
    if (!existing || rank(card) > rank(existing) || (rank(card) === rank(existing) && card.oracle_id < existing.oracle_id)) {
        cardMap.set(name, card);
    }
}

/** @param {Iterable<CardIdentity>} cards @param {Set<string>} legalOracleIds @param {string} formatSlug */
export function illegalCardNames(cards, legalOracleIds, formatSlug) {
    return [...cards].filter(card => !isCardLegal(card, legalOracleIds, formatSlug)).map(card => card.name);
}
