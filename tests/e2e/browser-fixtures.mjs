import { analysisFixture, publishedArticles, authCookie, origin, sessionFixture, testToken, user } from './data.mjs';

export async function mockBrowser(context, { authenticated = false, analysisError = false } = {}) {
    let signedIn = authenticated;
    const board = { id: 'fixture-board', title: 'Tablero E2E', color: '#7c3aed' };
    const columns = [{ id: 'fixture-todo', title: 'Pendiente', position: 0 }, { id: 'fixture-done', title: 'Hecho', position: 1 }];
    let cards = [{ id: 'fixture-card', title: 'Tarjeta E2E', column_id: columns[0].id, position: 0, priority: 'low' }, { id: 'fixture-card-two', title: 'Segunda tarjeta', column_id: columns[0].id, position: 1, priority: 'medium' }];
    // Playwright derives Secure from the scheme when given a URL, overriding
    // secure:true for HTTP localhost. Use domain/path to preserve the required
    // Secure attribute of the __Secure- cookie; Chromium trusts localhost.
    if (signedIn) await context.addCookies([{ name: authCookie, value: testToken, domain: new URL(origin).hostname, path: '/', httpOnly: true, secure: true, sameSite: 'Lax' }]);
    const json = (route, data, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(data) });
    const response = (route, data, count = null) => json(route, { data, count, error: null });
    await context.route('**/*', async route => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.origin !== origin) return route.abort();
        if (url.pathname === '/api/auth/get-session') return json(route, signedIn ? sessionFixture() : null);
        if (url.pathname === '/api/auth/sign-out') {
            signedIn = false;
            await context.clearCookies();
            return json(route, { success: true });
        }
        if (url.pathname === '/api/auth/sign-in/social') return json(route, { message: 'OAuth simulado, sin conexión externa' }, 400);
        if (url.pathname === '/api/data/blog_posts') {
            const descriptor = request.postDataJSON();
            const filter = field => descriptor.filters?.find(item => item.field === field)?.value;
            const lang = filter('blog_post_translations.language_code') === 'en' ? 'en' : 'es';
            const slug = filter('slug');
            const posts = publishedArticles(lang, Boolean(descriptor.select?.includes('content')), slug);
            if (descriptor.single) return posts.length === 1 ? response(route, posts[0]) : json(route, { error: { message: 'Not found' } }, 404);
            if (filter('id')) return response(route, []);
            return response(route, posts, posts.length);
        }
        if (url.pathname === '/api/data/ensure_app_user' && signedIn) return response(route, user);
        if (signedIn && url.pathname === '/api/data/kanban_boards' && request.postDataJSON().op === 'select') return response(route, [board]);
        if (signedIn && url.pathname === '/api/data/kanban_columns' && request.postDataJSON().op === 'select') return response(route, columns);
        if (signedIn && url.pathname === '/api/data/kanban_cards' && request.postDataJSON().op === 'select') return response(route, [...cards].sort((a, b) => a.position - b.position));
        if (signedIn && url.pathname === '/api/data/kanban_reorder_cards' && request.postDataJSON().op === 'rpc') {
            const updates = request.postDataJSON().payload.p_updates;
            cards = cards.map(card => ({ ...card, ...updates.find(item => item.id === card.id) }));
            return response(route, null);
        }
        if (signedIn && url.pathname === '/api/data/places_with_item_counts') return response(route, [{ id: 'fixture-place', name: 'Café E2E', type: 'cafe', item_count: 1, notes: 'Lugar simulado' }]);
        if (signedIn && url.pathname === '/api/data/place_items' && request.postDataJSON().op === 'select') return response(route, [{ id: 'fixture-item', name: 'Café de prueba', price: 2000 }]);
        if (url.pathname === '/api/data/mtg_analysis_runs' && signedIn) {
            const descriptor = request.postDataJSON();
            if (descriptor.op === 'insert') return response(route, { id: 'e2e-analysis-id' });
            return response(route, descriptor.single ? null : []);
        }
        if (url.pathname === '/api/mtg/analyze' && signedIn) {
            if (analysisError) return json(route, { error: { message: 'Análisis no disponible (prueba)' } }, 503);
            return json(route, analysisFixture(request.postDataJSON()));
        }
        // Never pass unexpected client data/auth writes through to the app.
        if (url.pathname.startsWith('/api/data/') || url.pathname.startsWith('/api/auth/') || url.pathname.startsWith('/api/mtg/')) return json(route, { error: { message: 'Unmocked E2E request' } }, 403);
        return route.continue();
    });
}
