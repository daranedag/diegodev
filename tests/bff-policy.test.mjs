import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateOperation as validate } from '../src/server/data-policy.mjs';
const id = '12345678-1234-1234-1234-123456789abc';
const eq = (field, value) => ({ op: 'eq', field, value });
const blogFields = 'id,slug,cover_image_url,published_at,views_count,reading_time_minutes,blog_post_translations!inner(title,excerpt,content,meta_description)';
test('blog is public but always published and language-scoped', () => {
    const q = validate('blog_posts', {op:'select',select:blogFields,filters:[eq('blog_post_translations.language_code','es')]});
    assert.equal(q.public,true);
    assert.equal(q.params.get('status'),'eq.published');
    assert.throws(() => validate('blog_posts',{op:'select',select:blogFields,filters:[eq('status','draft'),eq('blog_post_translations.language_code','es')]}));
    assert.throws(() => validate('blog_posts',{op:'select',select:'*'}));
});
test('private reads use approved projections and filters', () => {
    const q = validate('kanban_cards',{op:'select',select:'id, title, position',filters:[{op:'in',field:'column_id',value:[id]}]});
    assert.equal(q.public,false);
    assert.equal(q.params.get('column_id'),`in.(${id})`);
    assert.throws(() => validate('kanban_cards',{op:'select',select:'*,auth.users(*)'}));
    assert.throws(() => validate('places',{op:'select',filters:[eq('id','x,or(true)')]}));
});
test('owner is assigned by server; no browser ownership changes', () => {
    const q = validate('kanban_boards',{op:'insert',payload:[{user_id:id,title:'Preview',color:'#7c3aed'}]});
    assert.equal(q.owner,true);
    assert.deepEqual(q.payload,{title:'Preview',color:'#7c3aed'});
    assert.throws(() => validate('kanban_boards',{op:'update',payload:{user_id:id},filters:[eq('id',id)]}));
});
test('mutations must target one exact record', () => {
    assert.throws(() => validate('kanban_boards',{op:'delete'}));
    assert.throws(() => validate('places',{op:'update',payload:{name:'Test'},filters:[eq('id','*')]}));
    assert.equal(validate('places',{op:'delete',filters:[eq('id',id)]}).method,'DELETE');
});
test('RPC, tables and operations are explicitly allowlisted', () => {
    for (const resource of ['auth.users','mtg_cards','mtg_consume_analysis_quota','__proto__','constructor']) assert.throws(() => validate(resource,{op:'select'}));
    assert.throws(() => validate('blog_posts',{op:'delete',filters:[eq('id',id)]}));
    assert.throws(() => validate('ensure_app_user',{op:'rpc',payload:{user_id:id}}));
    assert.equal(validate('kanban_reorder_cards',{op:'rpc',payload:{p_updates:[{id,column_id:id,position:0}]}}).public,false);
    assert.throws(() => validate('kanban_reorder_cards',{op:'rpc',payload:{p_updates:[{id,column_id:id,position:-1}]}}));
});
test('MTG result accepts numeric tier, history relation, and bounded paging', () => {
    const q = validate('mtg_analysis_runs',{op:'insert',payload:{deck_id:null,format_slug:'standard',status:'completed',tier_detected:2,confidence_score:0.5,strengths:['a'],weaknesses:['b'],analysis_data:{result:1},deck_hash:'a'.repeat(64)}});
    assert.equal(q.payload.tier_detected,2);
    assert.equal(validate('mtg_analysis_runs',{op:'select',select:'id,mtg_user_decks(name)',limit:12}).params.get('limit'),'12');
    assert.throws(() => validate('mtg_analysis_runs',{op:'select',limit:10001}));
});
