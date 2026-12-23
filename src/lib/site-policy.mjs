export const SITE_ORIGIN = 'https://www.diegui.dev';
export const PREVIEW_ORIGIN = 'https://diegodev-git-preview-diego-aranedas-projects.vercel.app';
export const PRODUCTION_ALIAS = 'diegodev-phi.vercel.app';
export const PRIVATE_PATHS = ['/kanban', '/places', '/mtg', '/design-system', '/api'];

// Publishing is deliberately opt-in and impossible on a preview deployment.
export function isIndexable(env) {
    return env.SITE_INDEXABLE === 'true' && env.VERCEL_ENV === 'production' && env.NEON_BRANCH === 'production';
}

export const PUBLIC_PAGES = {
    '/': ['Diego Araneda · Desarrollador fullstack en Valdivia', 'Ingeniero Civil en Informática en Valdivia, Chile, con más de 10 años de experiencia. Conoce mis proyectos de software, trayectoria y formas de contacto.'],
    '/bio': ['Sobre Diego Araneda · Trayectoria profesional', 'Conoce a Diego Araneda, Ingeniero Civil en Informática de Valdivia: su experiencia en desarrollo de software, enfoque profesional e intereses.'],
    '/cv': ['Currículum de Diego Araneda · Ingeniería informática', 'Consulta y descarga el currículum de Diego Araneda: experiencia laboral, formación, certificaciones y habilidades en desarrollo de software.'],
    '/portfolio': ['Portafolio de proyectos de software', 'Explora proyectos de desarrollo web y fullstack de Diego Araneda, incluyendo productos digitales, aplicaciones y las tecnologías utilizadas.'],
    '/blog': ['Blog de desarrollo de software y tecnología', 'Lee artículos de Diego Araneda sobre desarrollo de software, tecnología, experiencias profesionales y reflexiones personales.'],
    '/games/wordle': ['Wordle · Juego de palabras en español', 'Adivina una palabra de cinco o seis letras en seis intentos. Un nuevo desafío de palabras cada tres horas, directamente en tu navegador.'],
    '/games/arrow-cube': ['Arrow Cube · Juego de lógica 3D', 'Resuelve un cubo interactivo de flechas: encuentra las salidas libres y despeja el núcleo siguiendo el recorrido de cada flecha.'],
    '/games/cryptogram': ['Cryptogram · Juego de criptogramas', 'Descifra frases sustituyendo números por letras. Usa las pistas y reconstruye el mensaje antes de cometer tres errores.'],
    '/games/tantrix': ['Tantrix · Juego de fichas y conexiones', 'Gira y conecta fichas hexagonales para cerrar un circuito de colores que atraviese todas las piezas del desafío.'],
};

// The Vercel production alias also serves public HTML. Consolidate it into the
// same canonical origin as the sitemap without touching authentication or APIs.
/**
 * @param {Record<string, string | undefined>} env
 * @returns {Array<{source: string, destination: string, permanent: boolean, has: [{type: 'host', value: string}]}>}
 */
export function productionPageRedirects(env) {
    if (env.VERCEL !== '1' || !isIndexable(env)) return [];
    const pages = [...Object.keys(PUBLIC_PAGES), '/blog/:slug', '/privacidad', '/condiciones-del-servicio', '/eliminacion-de-datos', '/robots.txt', '/sitemap.xml'];
    return pages.map(source => ({
        source,
        destination: SITE_ORIGIN + source,
        permanent: true,
        has: [{ type: 'host', value: PRODUCTION_ALIAS.replace(/\./g, '\\.') }],
    }));
}

// Vercel assigns a new hostname to every deployment. Auth cookies and callback
// URLs must instead use the branch alias already trusted by Neon Auth.
// Limit this to page routes of this project's preview branch, not APIs/assets.
/**
 * @param {Record<string, string | undefined>} env
 * @returns {Array<{source: string, destination: string, permanent: boolean, has: [{type: 'host', value: string}]}>}
 */
export function previewPageRedirects(env) {
    if (env.VERCEL !== '1' || env.VERCEL_ENV !== 'preview' || env.VERCEL_GIT_COMMIT_REF !== 'preview' || env.NEON_BRANCH !== 'preview') return [];
    const host = env.VERCEL_URL;
    const alias = new URL(PREVIEW_ORIGIN).hostname;
    if (!host || host === alias || !/^diegodev-[a-z0-9]+-diego-aranedas-projects\.vercel\.app$/.test(host)) return [];
    const pages = [...Object.keys(PUBLIC_PAGES), ...PRIVATE_PATHS.filter(path => path !== '/api'), '/blog/:slug', '/privacidad', '/condiciones-del-servicio', '/eliminacion-de-datos'];
    return pages.map(source => ({
        source,
        destination: PREVIEW_ORIGIN + source,
        permanent: false,
        has: [{ type: 'host', value: host.replace(/\./g, '\\.') }],
    }));
}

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
