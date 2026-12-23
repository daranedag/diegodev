import { SITE_ORIGIN } from './site-policy.mjs';

const EMBED_HOSTS = new Set(['www.youtube.com', 'youtube.com', 'player.vimeo.com']);

// Both the real browser DOM and the server's inert DOM use the same sanitizer
// policy. Never return the original HTML on an error or unsupported platform.
export function sanitizeBlogContent(content, purifier, document) {
    if (!purifier.isSupported) throw new Error('Blog sanitizer unavailable');
    const fragment = purifier.sanitize(typeof content === 'string' ? content : '', {
        USE_PROFILES: { html: true },
        ADD_TAGS: ['iframe'],
        ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'target'],
        FORBID_TAGS: ['form', 'input', 'button', 'select', 'textarea', 'style', 'object', 'embed', 'base', 'link', 'meta'],
        FORBID_ATTR: ['srcdoc'],
        RETURN_DOM_FRAGMENT: true,
    });
    if (!fragment) throw new Error('Blog sanitizer returned no fragment');
    fragment.querySelectorAll('iframe').forEach(iframe => {
        try {
            // Embeds must be explicitly HTTPS and on an approved provider.
            const source = new URL(iframe.getAttribute('src') || '', SITE_ORIGIN);
            if (source.protocol !== 'https:' || source.username || source.password || source.port || !EMBED_HOSTS.has(source.hostname)) {
                iframe.remove();
                return;
            }
            iframe.setAttribute('src', source.href);
            iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
            iframe.setAttribute('referrerpolicy', 'no-referrer');
            iframe.setAttribute('loading', 'lazy');
        } catch { iframe.remove(); }
    });
    fragment.querySelectorAll('img').forEach((img, index) => {
        img.setAttribute('decoding', 'async');
        if (index > 0) img.setAttribute('loading', 'lazy');
    });
    fragment.querySelectorAll('a[target]').forEach(link => {
        const target = link.getAttribute('target')?.toLowerCase();
        if (target === '_blank') link.setAttribute('rel', 'noopener noreferrer');
        else if (target !== '_self') link.removeAttribute('target');
    });
    const container = document.createElement('div');
    container.append(fragment);
    return container.innerHTML;
}
