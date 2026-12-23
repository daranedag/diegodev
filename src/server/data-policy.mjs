// Fixed application resources, projections, filters and writable fields.
import { safeHttpUrl } from '../lib/site-policy.mjs';
import { BLOG_ARTICLE_SELECT } from '../lib/blog-list.mjs';
const list = s => s.split(',');
const specs = {
    blog_posts: { read: true, fields: [], filters: ['id','slug','status','blog_post_translations.language_code','blog_post_tags.blog_tags.slug'], order: ['published_at'] },
    kanban_boards: { read: true, fields: list('id,title,color,created_at,user_id'), insert: list('title,color'), update: list('title,color'), delete: true, filters: ['id'], order: ['created_at'] },
    kanban_columns: { read: true, fields: list('id,title,position,color,board_id,user_id'), insert: list('board_id,title,position'), update: ['title'], delete: true, filters: ['id','board_id'], order: ['position'] },
    kanban_cards: { read: true, fields: list('id,title,description,position,due_date,priority,column_id,user_id'), insert: list('column_id,title,position'), update: list('title,description,priority,due_date'), delete: true, filters: ['id','column_id'], order: ['position'] },
    places: { read: true, fields: list('id,name,type,google_maps_url,phone,instagram,website,notes,created_at,updated_at,user_id'), insert: list('name,type,google_maps_url,phone,instagram,website,notes'), update: list('name,type,google_maps_url,phone,instagram,website,notes'), delete: true, filters: ['id'], order: ['created_at'] },
    place_items: { read: true, fields: list('id,name,price,notes,visited_date,created_at,place_id,user_id'), insert: list('place_id,name,price,notes,visited_date'), update: list('name,price,notes,visited_date'), delete: true, filters: ['id','place_id'], order: ['visited_date'] },
    mtg_analysis_runs: { read: true, fields: list('id,format_slug,archetype_detected,strategy_detected,tier_detected,confidence_score,analysis_data,deck_id,created_at,user_id,deck_hash,status,strengths,weaknesses'), insert: list('deck_id,format_slug,status,archetype_detected,strategy_detected,tier_detected,confidence_score,strengths,weaknesses,analysis_data,deck_hash'), delete: true, filters: ['id','user_id','deck_hash','status'], order: ['created_at'] },
    mtg_user_decks: { read: false, fields: list('id,user_id,name,format_slug,raw_decklist,created_at'), insert: list('name,format_slug,raw_decklist'), filters: [], order: [] },
};
const blogBase = 'id,slug,cover_image_url,published_at,views_count,reading_time_minutes';
const blogSelects = [
    `${blogBase},blog_post_translations!inner(title,excerpt,meta_description),blog_post_tags(blog_tags(slug,blog_tag_translations!inner(name)))`,
    `${blogBase},blog_post_translations!inner(title,excerpt,content,meta_description)`,
    `${blogBase},blog_post_translations!inner(title,excerpt)`,
];
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const slug = /^[\p{L}\p{N}][\p{L}\p{N}_-]{0,199}$/u;
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const fail = () => { throw new Error('Invalid or unsupported application operation'); };
const integer = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const isUuid = v => typeof v === 'string' && uuid.test(v);
const rpcNames = new Set(['ensure_app_user','places_with_item_counts','kanban_reorder_cards']);

function filterValue(field, value) {
    if (field === 'status') return value === 'published' || value === 'completed';
    if (field === 'deck_hash') return typeof value === 'string' && /^[0-9a-f]{64}$/i.test(value);
    if (field.endsWith('language_code')) return value === 'es' || value === 'en';
    if (field.endsWith('slug')) return typeof value === 'string' && slug.test(value);
    return isUuid(value);
}

function validField(key, value) {
    if (key === 'deck_id') return value === null || isUuid(value);
    if (key.endsWith('_id')) return isUuid(value);
    if (key === 'position') return integer(value, 0, 10000);
    if (key === 'color') return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
    if (key === 'priority') return ['low','medium','high'].includes(value);
    if (key === 'type') return ['restaurant','bar','cafe','otro'].includes(value);
    if (key === 'website' || key === 'google_maps_url') return value === null || (typeof value === 'string' && value.length <= 10000 && safeHttpUrl(value) !== null);
    if (key === 'due_date' || key === 'visited_date') return value === null || (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value));
    if (key === 'deck_hash') return filterValue(key, value);
    if (key === 'status') return value === 'completed';
    if (key === 'tier_detected') return value === null || integer(value, 0, 100);
    if (key === 'confidence_score') return value === null || (typeof value === 'number' && Number.isFinite(value));
    if (['strengths','weaknesses'].includes(key)) return value === null || (Array.isArray(value) && value.length <= 100 && value.every(v => typeof v === 'string' && v.length <= 10000));
    if (key === 'analysis_data') return plain(value);
    if (key === 'title' || key === 'name') return typeof value === 'string' && value.trim().length > 0 && value.length <= 300;
    return value === null || (typeof value === 'string' && value.length <= (key === 'raw_decklist' ? 32000 : 10000));
}

export function validateOperation(resource, body) {
    if (!plain(body)) fail();
    if (rpcNames.has(resource)) {
        if (body.op !== 'rpc' || !plain(body.payload ?? {})) fail();
        const payload = body.payload ?? {};
        if (resource === 'kanban_reorder_cards') {
            if (Object.keys(payload).length !== 1 || !Array.isArray(payload.p_updates) || payload.p_updates.length > 500 || !payload.p_updates.every(v => plain(v) && Object.keys(v).length === 3 && isUuid(v.id) && isUuid(v.column_id) && integer(v.position,0,10000))) fail();
        } else if (Object.keys(payload).length) fail();
        return { public: false, path: `rpc/${resource}`, method: 'POST', params: new URLSearchParams(), payload, count: false, single: null, mutation: false, owner: false };
    }
    if (!Object.hasOwn(specs, resource)) fail();
    const spec = specs[resource];
    const op = body.op;
    if (!['select','insert','update','delete'].includes(op) || (op === 'select' ? !spec.read : !spec[op])) fail();
    const params = new URLSearchParams();
    const filters = body.filters ?? [];
    if (!Array.isArray(filters) || filters.length > 8) fail();
    const seen = new Set();
    for (const f of filters) {
        if (!plain(f) || !spec.filters.includes(f.field) || seen.has(f.field)) fail();
        seen.add(f.field);
        if (f.op === 'in') {
            if (resource !== 'kanban_cards' || f.field !== 'column_id' || !Array.isArray(f.value) || f.value.length < 1 || f.value.length > 500 || !f.value.every(isUuid)) fail();
            params.set(f.field, `in.(${f.value.join(',')})`);
        } else {
            if (f.op !== 'eq' && !(resource === 'blog_posts' && f.field === 'id' && f.op === 'neq')) fail();
            if (!filterValue(f.field, f.value)) fail();
            params.set(f.field, `${f.op}.${f.value}`);
        }
    }
    const mutation = op !== 'select';
    if (op === 'update' || op === 'delete') {
        if (filters.length !== 1 || filters[0].field !== 'id' || filters[0].op !== 'eq') fail();
    }
    if (op === 'insert' && filters.length) fail();
    if (resource === 'blog_posts') {
        params.set('status','eq.published');
        if (!seen.has('blog_post_translations.language_code')) fail();
    }
    let projection = typeof body.select === 'string' ? body.select.replace(/\s+/g,'') : '';
    if (resource === 'blog_posts') {
        // Full article with tags is allowed only for one explicitly selected slug.
        if (projection === BLOG_ARTICLE_SELECT) {
            if (!seen.has('slug') || body.single !== 'single') fail();
        } else if (!blogSelects.includes(projection)) fail();
    }
    else {
        if (!projection || projection === '*') projection = spec.fields.join(',');
        const simple = projection.replace(/,mtg_user_decks\(name\)$/, '');
        if (!simple.split(',').every(f => spec.fields.includes(f)) || (simple !== projection && resource !== 'mtg_analysis_runs')) fail();
    }
    params.set('select',projection);
    if (body.order !== undefined) {
        if (mutation || !plain(body.order) || !spec.order.includes(body.order.field) || typeof body.order.ascending !== 'boolean') fail();
        params.set('order',`${body.order.field}.${body.order.ascending ? 'asc' : 'desc'}`);
    }
    if (body.range !== undefined) {
        const r = body.range;
        if (mutation || !Array.isArray(r) || r.length !== 2 || !integer(r[0],0,100000) || !integer(r[1],r[0],r[0]+99)) fail();
        params.set('offset',String(r[0])); params.set('limit',String(r[1]-r[0]+1));
    } else if (body.limit !== undefined) {
        if (mutation || !integer(body.limit,1,100)) fail();
        params.set('limit',String(body.limit));
    } else if (!mutation) params.set('limit', resource === 'blog_posts' ? '100' : '1000');
    let payload;
    if (op === 'insert' || op === 'update') {
        const input = op === 'insert' && Array.isArray(body.payload) && body.payload.length === 1 ? body.payload[0] : body.payload;
        if (!plain(input)) fail();
        payload = {};
        for (const [key,value] of Object.entries(input)) {
            if (key === 'user_id' && op === 'insert') { if (!isUuid(value)) fail(); continue; }
            if (!spec[op].includes(key) || !validField(key,value)) fail();
            payload[key] = value;
        }
        if (!Object.keys(payload).length) fail();
    }
    if (body.single !== undefined && !['single','maybeSingle'].includes(body.single)) fail();
    return { public: resource === 'blog_posts', path: resource, method: {select:'GET',insert:'POST',update:'PATCH',delete:'DELETE'}[op], params, payload, count: body.count === 'exact' && !mutation, single: body.single ?? null, mutation, owner: op === 'insert' };
}
