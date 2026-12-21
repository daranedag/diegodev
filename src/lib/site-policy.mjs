export const SITE_ORIGIN = 'https://www.diegui.dev';
export const PRIVATE_PATHS = ['/kanban', '/places', '/mtg', '/design-system', '/api'];

// Publishing is deliberately opt-in and impossible on a preview deployment.
export function isIndexable(env) {
    return env.SITE_INDEXABLE === 'true' && env.VERCEL_ENV === 'production' && env.NEON_BRANCH === 'production';
}

export const PUBLIC_PAGES = {
    '/': ['Diego Araneda', 'Ingeniero Civil en Informática y desarrollador full stack. Portafolio, experiencia y proyectos.'],
    '/bio': ['Sobre mí', 'Conoce la trayectoria profesional, intereses y experiencia de Diego Araneda.'],
    '/cv': ['Currículum', 'Experiencia profesional, formación y habilidades de Diego Araneda.'],
    '/portfolio': ['Portafolio', 'Explora proyectos de desarrollo web y software de Diego Araneda.'],
    '/blog': ['Blog', 'Artículos sobre desarrollo de software, tecnología y reflexiones personales.'],
    '/games/wordle': ['Wordle', 'Desafío de palabras para jugar en el navegador.'],
    '/games/arrow-cube': ['Arrow Cube', 'Desafío de lógica con un cubo de flechas interactivo.'],
    '/games/cryptogram': ['Cryptogram', 'Desafío de descifrado de palabras y mensajes.'],
    '/games/tantrix': ['Tantrix', 'Desafío de lógica y conexiones de colores.'],
};

export function safeHttpUrl(value) {
    if (typeof value !== 'string') return null;
    try {
        const url = new URL(value.trim());
        return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
    } catch { return null; }
}

export function blogPath(slug) {
    return typeof slug === 'string' && /^[\p{L}\p{N}][\p{L}\p{N}_-]{0,199}$/u.test(slug)
        ? '/blog/' + encodeURIComponent(slug) : null;
}

export function validateSocialSignIn(body, origin) {
    if (!body || typeof body !== 'object' || Array.isArray(body) || body.provider !== 'google' || body.idToken != null) return false;
    for (const key of ['callbackURL', 'errorCallbackURL', 'newUserCallbackURL']) {
        if (body[key] === undefined) continue;
        if (typeof body[key] !== 'string') return false;
        try {
            const url = new URL(body[key], origin);
            if (url.origin !== origin || url.username || url.password) return false;
        } catch { return false; }
    }
    return true;
}
