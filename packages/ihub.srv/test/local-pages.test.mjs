// local/pages (自分だけの、タブの表示と並び) と、ui/pages の tabs.order のテスト。(yanqirenshi/iHub#328 の 4-B)
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadDataDir, validateData, validateDataDir, findCollection } from '../src/validation/index.mjs';
import { createApp } from '../src/app.mjs';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const EXAMPLE = join(ROOT, 'packages/ihub.core/examples/data');

function dataWith (name, value) {
    const data = loadDataDir(EXAMPLE);

    if (value !== undefined)
        data[name] = value;

    return data;
}

const LOCAL = (pages)=> validateData(dataWith('local/pages', pages)).filter(e=> e.startsWith('local/pages'));
const UI = (pages)=> validateData(dataWith('ui/pages', pages)).filter(e=> e.startsWith('ui/'));

test('local/pages: ファイルが無くても、検査が通る (default は {}・個人の設定なので、無くてよい)', ()=> {
    const c = findCollection('local/pages');

    assert.deepEqual(c.schema.default, {});
    assert.equal(c.optional, true);
    assert.deepEqual(validateData(dataWith('local/pages', undefined)), []);
});

test('local/pages: 雛形 (examples/data) と参照アプリの data/ には、置かない', ()=> {
    for (const dir of ['data', 'packages/ihub.core/examples/data'])
        assert.equal('local/pages' in loadDataDir(join(ROOT, dir)), false, dir);

    assert.deepEqual(validateDataDir(EXAMPLE), []);
});

test('local/pages: 正しい例が通る (隠す・並べる・初めに開く)', ()=> {
    const pages = {
        PAGE_API: { tabs: { selected: 'wbs', order: ['wbs', 'dfd'], list: [{ code: 'help', hidden: true }, { code: 'dfd' }] } },
        PAGE_ORGANIZATIONS: { tabs: { order: ['b'] } },
        PAGE_EMPTY: {},
        PAGE_NO_LIST: { tabs: {} },
    };

    assert.deepEqual(LOCAL(pages), []);
    assert.deepEqual(LOCAL({}), []);
});

test('local/pages: 書けないもの (path・frame・component・panel・props・label) と、書き間違いを止める', ()=> {
    const cases = {
        'ページの id が PAGE_ で始まらない': { MY_PAGE: {} },
        'ページの id に小文字': { PAGE_my: {} },
        'path は書けない': { PAGE_API: { path: '/x' } },
        'frame は書けない': { PAGE_API: { frame: 'tabs' } },
        'component は書けない': { PAGE_API: { frame: 'component', component: 'Help' } },
        'ページの項目の書き間違い (tab)': { PAGE_API: { tab: {} } },
        'tabs の項目の書き間違い (lists)': { PAGE_API: { tabs: { lists: [] } } },
        'selected が空': { PAGE_API: { tabs: { selected: '' } } },
        'selected が文字でない': { PAGE_API: { tabs: { selected: 1 } } },
        'order が配列でない': { PAGE_API: { tabs: { order: 'a' } } },
        'order に文字でないもの': { PAGE_API: { tabs: { order: [1] } } },
        'order の code に大文字': { PAGE_API: { tabs: { order: ['Dfd'] } } },
        'order の code が - で始まる': { PAGE_API: { tabs: { order: ['-a'] } } },
        'order の code が重なる': { PAGE_API: { tabs: { order: ['a', 'a'] } } },
        'list が配列でない': { PAGE_API: { tabs: { list: {} } } },
        'タブに code が無い': { PAGE_API: { tabs: { list: [{ hidden: true }] } } },
        'タブの code に大文字': { PAGE_API: { tabs: { list: [{ code: 'Dfd' }] } } },
        'タブの label は書けない': { PAGE_API: { tabs: { list: [{ code: 'dfd', label: 'X' }] } } },
        'タブの panel は書けない': { PAGE_API: { tabs: { list: [{ code: 'dfd', panel: 'AppDfd' }] } } },
        'タブの props は書けない': { PAGE_API: { tabs: { list: [{ code: 'dfd', props: {} }] } } },
        'hidden が false': { PAGE_API: { tabs: { list: [{ code: 'help', hidden: false }] } } },
        'ページがオブジェクトでない': { PAGE_API: [] },
    };

    for (const [name, pages] of Object.entries(cases))
        assert.ok(LOCAL(pages).length > 0, `${name} が通ってしまった`);
});

test('local/pages: 1 つのページの中で、タブの code が重なると止める。別のページなら通る', ()=> {
    const dup = { PAGE_API: { tabs: { list: [{ code: 'dfd' }, { code: 'wbs' }, { code: 'dfd', hidden: true }] } } };

    assert.deepEqual(LOCAL(dup), ['local/pages: PAGE_API のタブの code が重なっています。(code=dfd)']);
    assert.deepEqual(LOCAL({ PAGE_API: { tabs: { list: [{ code: 'dfd' }] } }, PAGE_BATCHS: { tabs: { list: [{ code: 'dfd' }] } } }), []);
});

test('local/pages: スキーマに合わないときは、ルールのエラーを重ねて出さない', ()=> {
    const errors = LOCAL({ PAGE_API: { tabs: { list: [{ code: 'dfd', label: 'x' }, { code: 'dfd' }] } } });

    assert.ok(errors.length > 0);
    assert.ok(errors.every(e=> !e.includes('重なっています')), errors.join('\n'));
});

test('local/pages: ほかのコレクション (local/account_menus) の検査は、いままでどおり', ()=> {
    const data = dataWith('local/account_menus', { iHub: { markets: 'off' } });

    assert.deepEqual(validateData(data), ['local/account_menus/iHub/markets: booleanでなければいけない']);
    assert.deepEqual(validateData(dataWith('local/account_menus', { iHub: { markets: false } })), []);
});

test('ui/pages: tabs.order が書ける。書き間違いは止める', ()=> {
    assert.deepEqual(UI({ PAGE_API: { tabs: { order: ['wbs', 'dfd'] } } }), []);
    assert.deepEqual(UI({ PAGE_API: { tabs: { selected: 'wbs', order: [], list: [{ code: 'dfd', label: 'A' }] } } }), []);

    for (const order of ['a', [1], ['Dfd'], ['-a'], ['a', 'a'], {}])
        assert.ok(UI({ PAGE_API: { tabs: { order } } }).length > 0, JSON.stringify(order));
});

// API: 新しい API は作らない。汎用の API で読み書きできる。
let dir;
let app;

beforeEach(()=> {
    dir = mkdtempSync(join(tmpdir(), 'ihub-local-pages-'));
    cpSync(EXAMPLE, dir, { recursive: true });
    app = createApp({ data_dir: dir });
});

afterEach(()=> {
    app.stopWatching?.();
    rmSync(dir, { recursive: true, force: true });
});

const request = (path, { method = 'GET', body, headers = {} } = {})=> app.request(path, {
    method,
    headers: { host: 'localhost:4000', ...(body ? { 'content-type': 'application/json' } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
});

test('GET /api/data と GET /api/local/pages は、ファイルが無いとき {} を返す', async ()=> {
    const all = await (await request('/api/data')).json();

    assert.deepEqual(all.collections['local/pages'], {});

    const res = await request('/api/local/pages');

    assert.equal(res.status, 200);
    assert.deepEqual((await res.json()).data, {});
    assert.ok(res.headers.get('etag'), 'ETag が付く');
});

test('PATCH /api/local/pages で、書き・null で消せる。合わない形は 400 で、ファイルに書かれない', async ()=> {
    const file = join(dir, 'local/pages.json');
    const body = { PAGE_API: { tabs: { order: ['wbs', 'dfd'], list: [{ code: 'help', hidden: true }] } } };

    assert.equal((await request('/api/local/pages', { method: 'PATCH', body })).status, 200);
    assert.deepEqual((await (await request('/api/local/pages')).json()).data, body);
    assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), body);

    for (const bad of [
        { PAGE_BATCHS: { path: '/x' } },
        { PAGE_BATCHS: { tabs: { list: [{ code: 'a', panel: 'AppX' }] } } },
        { PAGE_BATCHS: { tabs: { list: [{ code: 'a' }, { code: 'a' }] } } },
        { PAGE_BATCHS: { tabs: { order: ['a', 'a'] } } },
    ])
        assert.equal((await request('/api/local/pages', { method: 'PATCH', body: bad })).status, 400, JSON.stringify(bad));

    assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), body);

    assert.equal((await request('/api/local/pages', { method: 'PATCH', body: { PAGE_API: null } })).status, 200);
    assert.deepEqual((await (await request('/api/local/pages')).json()).data, {});
});

test('PATCH /api/local/pages: If-Match が古いときは 412 で、書かない', async ()=> {
    const first = await request('/api/local/pages');
    const etag = first.headers.get('etag');

    await request('/api/local/pages', { method: 'PATCH', body: { PAGE_API: { tabs: { selected: 'wbs' } } } });

    const stale = await request('/api/local/pages', { method: 'PATCH', body: { PAGE_API: null }, headers: { 'if-match': etag } });

    assert.equal(stale.status, 412);
    assert.deepEqual((await (await request('/api/local/pages')).json()).data, { PAGE_API: { tabs: { selected: 'wbs' } } });

    const fresh = (await request('/api/local/pages')).headers.get('etag');
    const ok = await request('/api/local/pages', { method: 'PATCH', body: { PAGE_API: null }, headers: { 'if-match': fresh } });

    assert.equal(ok.status, 200);
});

test('ihub-srv check: data/ に local/pages があっても、無くても通る', ()=> {
    assert.equal(existsSync(join(dir, 'local/pages.json')), false);
    assert.deepEqual(validateDataDir(dir), []);
});
