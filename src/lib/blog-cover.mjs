const WIDTHS = [480, 768, 1200];
const CARD_SIZES = '(min-width: 1280px) 380px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, calc(100vw - 40px)';
const FEATURED_SIZES = '(min-width: 1280px) 620px, (min-width: 1024px) 52vw, (min-width: 640px) calc(100vw - 64px), calc(100vw - 40px)';
const DETAIL_SIZES = '(min-width: 1024px) 928px, (min-width: 640px) calc(100vw - 64px), calc(100vw - 40px)';

export function isBlogImageKitCover(source) {
    try {
        const url = new URL(source);
        return url.origin === 'https://ik.imagekit.io' && !url.username && !url.password &&
            url.pathname.startsWith('/daranedag/') && !url.pathname.includes('/tr:') &&
            /\.(?:png|jpe?g|webp|avif)$/i.test(url.pathname) &&
            [...url.searchParams.keys()].every(key => key === 'updatedAt');
    } catch { return false; }
}

export function blogCoverProps(source, { featured = false, detail = false } = {}) {
    if (!isBlogImageKitCover(source)) return { src: source };
    const variant = width => {
        const url = new URL(source);
        url.searchParams.set('tr', `w-${width},q-80`);
        return url.href;
    };
    return {
        src: variant(768),
        srcSet: WIDTHS.map(width => `${variant(width)} ${width}w`).join(', '),
        sizes: detail ? DETAIL_SIZES : featured ? FEATURED_SIZES : CARD_SIZES,
        crossOrigin: 'anonymous',
    };
}

// Retry a bounded number of times; never transform arbitrary URLs or signed assets.
export function blogCoverAttempt(source, stage, options) {
    if (stage === 0) return blogCoverProps(source, options);
    if (!isBlogImageKitCover(source)) return null;
    if (stage === 1) return { src: source, crossOrigin: 'anonymous' };
    if (stage === 2) return { src: source };
    return null;
}
