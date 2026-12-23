import { CASE_PAGE_METADATA } from "./commercial-routes.mjs";

export const SITE_ORIGIN = 'https://www.diegui.dev';
export const PREVIEW_ORIGIN = 'https://diegodev-git-preview-diego-aranedas-projects.vercel.app';
export const PRODUCTION_ALIAS = 'diegodev-phi.vercel.app';
export const PRIVATE_PATHS = ['/kanban', '/places', '/mtg', '/design-system', '/api'];

// Publishing is deliberately opt-in and impossible on a preview deployment.
export function isIndexable(env) {
    return env.SITE_INDEXABLE === 'true' && env.VERCEL_ENV === 'production' && env.NEON_BRANCH === 'production';
}

export const PUBLIC_PAGES = {
    '/services': ['Desarrollo de software a medida en Valdivia', 'Servicios de desarrollo web, aplicaciones fullstack, backend, APIs e integraciones y evolución de software con Diego Araneda.'],
    ...CASE_PAGE_METADATA.es,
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

export const EN_PUBLIC_PAGES = {
    '/services': ['Custom software development in Valdivia', 'Web development, fullstack applications, backend, APIs, integrations and software improvement services with Diego Araneda.'],
    ...CASE_PAGE_METADATA.en,
    '/': ['Diego Araneda — Fullstack Developer in Valdivia', 'Computer science engineer in Valdivia, Chile, with over 10 years of experience. Explore my software projects, career and ways to get in touch.'],
    '/bio': ['About Diego Araneda — Professional Background', 'Meet Diego Araneda, a computer science engineer in Valdivia: his software development experience, professional approach and interests.'],
    '/cv': ['Diego Araneda — Software Engineering CV', 'View and download Diego Araneda’s CV: work experience, education, certifications and software development skills.'],
    '/portfolio': ['Software Development Portfolio', 'Explore Diego Araneda’s web and fullstack development projects, digital products, applications and technologies.'],
    '/blog': ['Software Development and Technology Blog', 'Read Diego Araneda’s articles on software development, technology, professional experiences and personal reflections.'],
    '/games/wordle': ['Wordle — Spanish Word Game', 'Guess a Spanish word of five or six letters in six attempts. A new word challenge every three hours in your browser.'],
    '/games/arrow-cube': ['Arrow Cube — 3D Logic Game', 'Solve an interactive arrow cube: find open exits and clear the core by following each arrow’s path.'],
    '/games/cryptogram': ['Cryptogram — Codebreaking Game', 'Decode phrases by replacing numbers with letters. Use clues and reconstruct the message before making three mistakes.'],
    '/games/tantrix': ['Tantrix — Tile and Connection Game', 'Rotate and connect hexagonal tiles to close a colored circuit that runs through every piece of the challenge.'],
};

export function routeLanguage(path) { return path === '/en' || path.startsWith('/en/') ? 'en' : 'es'; }
export function unlocalizedPath(path) { return routeLanguage(path) === 'en' ? path.slice(3) || '/' : path; }
export function isPrivatePage(path) { return PRIVATE_PATHS.some(prefix => path === prefix || path.startsWith(prefix + '/')); }

// Only public pages have English routes. Never prefix APIs, legal documents,
// assets, OAuth callbacks or private tools.
export function localizedPath(path, language = 'es') {
    if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return path;
    const boundary = path.search(/[?#]/);
    const pathname = boundary < 0 ? path : path.slice(0, boundary);
    const suffix = boundary < 0 ? '' : path.slice(boundary);
    const base = unlocalizedPath(pathname);
    if (!Object.hasOwn(PUBLIC_PAGES, base) && !/^\/blog\/[^/]+$/.test(base)) return path;
    return (language === 'en' ? '/en' + (base === '/' ? '' : base) : base) + suffix;
}

export function languageAlternates(basePath, languages = ['es', 'en']) {
    if (!languages.includes('es') || !languages.includes('en')) return undefined;
    return { es: SITE_ORIGIN + localizedPath(basePath, 'es'), en: SITE_ORIGIN + localizedPath(basePath, 'en'), 'x-default': SITE_ORIGIN + localizedPath(basePath, 'es') };
}

export function languageSwitchPath(path, language, alternateAvailable = true) {
    const base = unlocalizedPath(path);
    if (Object.hasOwn(PUBLIC_PAGES, base)) return localizedPath(base, language);
    if (/^\/blog\/[^/]+$/.test(base)) return localizedPath(alternateAvailable ? base : '/blog', language);
    return localizedPath('/', language);
}

export const EN_ROUTE_SOURCES = [...Object.keys(EN_PUBLIC_PAGES).map(path => localizedPath(path, 'en')), '/en/blog/:slug'];

// The Vercel production alias also serves public HTML. Consolidate it into the
// same canonical origin as the sitemap without touching authentication or APIs.
/**
 * @param {Record<string, string | undefined>} env
 * @returns {Array<{source: string, destination: string, permanent: boolean, has: [{type: 'host', value: string}]}>}
 */
export function productionPageRedirects(env) {
    if (env.VERCEL !== '1' || !isIndexable(env)) return [];
    const pages = [...Object.keys(PUBLIC_PAGES), '/blog/:slug', ...EN_ROUTE_SOURCES, '/privacidad', '/condiciones-del-servicio', '/eliminacion-de-datos', '/robots.txt', '/sitemap.xml'];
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
    const pages = [...Object.keys(PUBLIC_PAGES), ...PRIVATE_PATHS.filter(path => path !== '/api'), '/blog/:slug', ...EN_ROUTE_SOURCES, '/privacidad', '/condiciones-del-servicio', '/eliminacion-de-datos'];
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
