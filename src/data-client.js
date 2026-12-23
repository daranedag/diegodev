let authClientPromise;
function getAuthClient() {
    return authClientPromise ??= import('@neon/neon-js/auth/next')
        .then(({ createAuthClient }) => createAuthClient())
        .catch(error => { authClientPromise = undefined; throw error; });
}

// Session restoration only needs the existing same-origin SDK-backed GET.
// Keep the interactive OAuth SDK out of the initial public-page JS path.
async function getSession() {
    try {
        const response = await fetch('/api/auth/get-session', {
            credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(15_000),
        });
        const data = await response.json();
        if (!response.ok || data?.error) return { data: null, error: { message: data?.error?.message || 'No se pudo recuperar tu sesión.' } };
        if (data === null || data?.user === null) return { data: null, error: null };
        if (typeof data?.user?.id !== 'string') throw new Error('Invalid session response');
        return { data: { user: { id: data.user.id } }, error: null };
    } catch { return { data: null, error: { message: 'No se pudo recuperar tu sesión.' } }; }
}
async function request(resource, descriptor) {
    try {
        const response = await fetch(`/api/data/${encodeURIComponent(resource)}`, {
            method: 'POST', credentials: 'same-origin', cache: 'no-store',
            headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(descriptor),
        });
        return await response.json();
    } catch { return { data: null, count: null, error: { message: 'No se pudo contactar al servidor.' } }; }
}

// Existing UI compatibility. The BFF validates every descriptor.
class Query {
    constructor(resource) { this.resource = resource; this.query = { op: 'select', filters: [] }; }
    select(fields = '*', options = {}) { this.query.select = fields; this.query.count = options.count; return this; }
    insert(payload) { this.query.op = 'insert'; this.query.payload = payload; return this; }
    update(payload) { this.query.op = 'update'; this.query.payload = payload; return this; }
    delete() { this.query.op = 'delete'; return this; }
    eq(field, value) { this.query.filters.push({ op: 'eq', field, value }); return this; }
    neq(field, value) { this.query.filters.push({ op: 'neq', field, value }); return this; }
    in(field, value) { this.query.filters.push({ op: 'in', field, value }); return this; }
    order(field, options = {}) { this.query.order = { field, ascending: options.ascending !== false }; return this; }
    range(start, end) { this.query.range = [start, end]; return this; }
    limit(limit) { this.query.limit = limit; return this; }
    single() { this.query.single = 'single'; return this; }
    maybeSingle() { this.query.single = 'maybeSingle'; return this; }
    then(resolve, reject) { return request(this.resource, this.query).then(resolve, reject); }
}

export const neon = {
    auth: {
        getSession,
        signIn: { social: async options => (await getAuthClient()).signIn.social(options) },
        signOut: async () => (await getAuthClient()).signOut(),
    },
    from: resource => new Query(resource),
    rpc: (resource, payload = {}) => request(resource, { op: 'rpc', payload }),
    analyzeDeck: async payload => {
        const response = await fetch('/api/mtg/analyze', {
            method: 'POST', credentials: 'same-origin', cache: 'no-store',
            headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error?.message ?? data.error ?? 'Analysis failed');
        return data;
    },
};
