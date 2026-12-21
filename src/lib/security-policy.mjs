// Keep the existing enforced policy while observing a stricter candidate.
export const ENFORCED_CSP = "frame-ancestors 'none'; object-src 'none'; base-uri 'self'";

export const REPORT_ONLY_CSP = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://ik.imagekit.io https://*.googleusercontent.com https://cards.scryfall.io https://c1.scryfall.com https://v1.screenshot.11ty.dev",
    "font-src 'self' data:",
    "connect-src 'self' https://ik.imagekit.io",
    "frame-src https://www.youtube.com https://youtube.com https://player.vimeo.com",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "form-action 'self'",
    ENFORCED_CSP,
].join('; ');

export function securityHeaders(env) {
    return [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Content-Security-Policy', value: ENFORCED_CSP },
        // Next hydration uses inline scripts; observe violations without breaking them.
        // No network reporting endpoint: diagnostics stay in browser DevTools.
        ...(env.NODE_ENV === 'production' ? [{ key: 'Content-Security-Policy-Report-Only', value: REPORT_ONLY_CSP }] : []),
    ];
}

export function isJsonContentType(value) {
    return typeof value === 'string' && value.split(';', 1)[0].trim().toLowerCase() === 'application/json';
}
