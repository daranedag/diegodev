export const origin = 'http://localhost:4317';
export const authCookie = '__Secure-neon-auth.session_token';
export const testToken = 'e2e-fixture-session-not-a-real-credential';
export const user = { id: '00000000-0000-4000-8000-000000000001', name: 'Usuario E2E', email: 'e2e@example.invalid', emailVerified: true, image: null, avatar_url: null };

export function sessionFixture() {
    const now = new Date().toISOString();
    return { user: { ...user, createdAt: now, updatedAt: now }, session: { id: 'e2e-session', userId: user.id, token: testToken, expiresAt: new Date(Date.now() + 3_600_000).toISOString(), createdAt: now, updatedAt: now } };
}

export const articleSlug = 'articulo-e2e';
export const spanishOnlySlug = 'solo-es-e2e';
export const englishOnlySlug = 'only-en-e2e';
export function article(language = 'es', withContent = false) {
    const english = language === 'en';
    return {
        id: '00000000-0000-4000-8000-000000000002', slug: articleSlug, published_at: '2026-12-01T12:00:00Z',
        cover_image_url: null, reading_time_minutes: 3, views_count: 10, blog_post_tags: [],
        blog_post_translations: [{ title: english ? 'E2E test article' : 'Artículo de prueba E2E', excerpt: english ? 'A deterministic sample' : 'Un contenido de prueba reproducible', meta_description: 'Fixture E2E', ...(withContent ? { content: `<p>${english ? 'Full test content.' : 'Contenido íntegro de prueba.'}</p><img src="/favicon.png" alt="" onerror="window.__e2eXss = true"><script>window.__e2eXss = true</script><iframe src="https://example.invalid/embed"></iframe>` } : {}) }],
    };
}

export function publishedArticles(language, withContent, slug) {
    const shared = article(language, withContent);
    const single = article(language, withContent);
    single.id = language === 'en' ? '00000000-0000-4000-8000-000000000004' : '00000000-0000-4000-8000-000000000003';
    single.slug = language === 'en' ? englishOnlySlug : spanishOnlySlug;
    single.blog_post_translations[0].title = language === 'en' ? 'English-only article' : 'Artículo solo en español';
    return [shared, single].filter(post => !slug || post.slug === slug);
}

export function analysisFixture(payload) {
    return { deck_name: payload.deck_name, format_slug: payload.format_slug, archetype_detected: 'Orzhov E2E', strategy_detected: 'midrange', tier_detected: 2, confidence_score: 0.82, strengths: ['Fortaleza simulada'], weaknesses: ['Debilidad simulada'], recommendations: [], similar_meta_decks: [], analysis_notes: [], data_available: true, llm_used: false };
}
