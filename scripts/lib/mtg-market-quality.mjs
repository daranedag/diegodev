// Refuse a market refresh that would replace existing prices with an empty feed.
export function assertMarketRowsReady(rows) {
    if (rows.length === 0) {
        throw new Error('MTGJSON market import resolved no cards; existing prices were not modified.');
    }
    const hasPrice = value => Number.isFinite(value) && value >= 0;
    if (!rows.some(row => hasPrice(row.cardkingdom_price_usd) || hasPrice(row.tcgplayer_price_usd))) {
        throw new Error('MTGJSON market import resolved no valid prices; existing prices were not modified.');
    }
}
