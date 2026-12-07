// ui/pages (画面の定義) のスキーマとルールのテスト。(0.16.0 から。yanqirenshi/iHub#310)
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadDataDir, validateData, validateDataDir, findCollection } from '../src/validation/index.mjs';
import { createApp } from '../src/app.mjs';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const EXAMPLE = join(ROOT, 'packages/ihub.core/examples/data');

// 雛形のデータに、ui/pages を足したもの。
function dataWith (pages) {
    const data = loadDataDir(EXAMPLE);

    if (pages !== undefined)
        data['ui/pages'] = pages;

    return data;
}

const ERRORS = (pages)=> validateData(dataWith(pages)).filter(e=> e.startsWith('ui/'));

test('ui/pages: ファイルが無くても、検査が通る (default は {})', ()=> {
    assert.deepEqual(findCollection('ui/pages').schema.default, {});
    assert.equal(findCollection('ui/pages').optional, true);
    assert.deepEqual(validateData(dataWith(undefined)), []);
});

test('ui/pages: 雛形 (examples/data) と参照アプリの data/ には、置かない (ファイルが無くても通る)', ()=> {
    for (const dir of ['data', 'packages/ihub.core/examples/data'])
        assert.equal('ui/pages' in loadDataDir(join(ROOT, dir)), false, dir);

    assert.deepEqual(validateDataDir(EXAMPLE), []);
});

test('ui/pages: 正しい例が通る (重ねる・消す・足す)', ()=> {
    const pages = {
        PAGE_API: {
            tabs: {
                selected: 'dfd',
                list: [
                    { code: 'dfd', label: 'DFD', panel: 'AppDfd' },
                    { code: 'wbs', label: '作業' },
                    { code: 'help', hidden: true },
                ],
            },
        },
        PAGE_MY: {
            frame: 'tabs',
            tabs: {
                selected: 'overview',
                list: [
                    { code: 'overview', label: '概要', panel: 'DddOverview' },
                    { code: 'wbs', label: 'WBS', panel: 'Wbs', props: { start_id: '1007' } },
                ],
            },
        },
        PAGE_EMPTY: {},
    };

    assert.deepEqual(ERRORS(pages), []);
    assert.deepEqual(ERRORS({}), []);
});

test('ui/pages: 書き間違いを止める', ()=> {
    const cases = {
        'ページの id が PAGE_ で始まらない': { MY_PAGE: {} },
        'ページの id に小文字がある': { PAGE_my: {} },
        'ページの項目の書き間違い (tab)': { PAGE_API: { tab: {} } },
        'frame が tabs 以外 (plain)': { PAGE_API: { frame: 'plain' } },
        'path が / で始まらない': { PAGE_API: { path: 'api' } },
        'path が /api/ で始まる': { PAGE_API: { path: '/api/x' } },
        'path の配列に /api/ で始まるものがある': { PAGE_API: { path: ['/x', '/api/x'] } },
        'path が空の配列': { PAGE_API: { path: [] } },
        'path に大文字': { PAGE_API: { path: '/Api' } },
        'path が / で終わる': { PAGE_API: { path: '/x/' } },
        'path の : パラメータの書き方が違う': { PAGE_API: { path: '/x/:Id' } },
        'component が小文字で始まる': { PAGE_API: { frame: 'component', component: 'help' } },
        'tabs の項目の書き間違い (lists)': { PAGE_API: { tabs: { lists: [] } } },
        'selected が空': { PAGE_API: { tabs: { selected: '' } } },
        'list が配列でない': { PAGE_API: { tabs: { list: {} } } },
        'タブに code が無い': { PAGE_API: { tabs: { list: [{ label: 'X' }] } } },
        'タブの code に大文字': { PAGE_API: { tabs: { list: [{ code: 'Dfd' }] } } },
        'タブの code が - で始まる': { PAGE_API: { tabs: { list: [{ code: '-dfd' }] } } },
        'タブの項目の書き間違い (lable)': { PAGE_API: { tabs: { list: [{ code: 'dfd', lable: 'DFD' }] } } },
        'panel が小文字で始まる': { PAGE_API: { tabs: { list: [{ code: 'dfd', panel: 'appDfd' }] } } },
        'panel に - がある': { PAGE_API: { tabs: { list: [{ code: 'dfd', panel: 'App-Dfd' }] } } },
        'props がオブジェクトでない': { PAGE_API: { tabs: { list: [{ code: 'dfd', props: 'x' }] } } },
        'hidden が false': { PAGE_API: { tabs: { list: [{ code: 'help', hidden: false }] } } },
    };

    for (const [name, pages] of Object.entries(cases))
        assert.ok(ERRORS(pages).length > 0, `${name} が通ってしまった`);
});

test('ui/pages: 1 つのページの中で、タブの code が重なると止める。別のページなら通る', ()=> {
    const dup = { PAGE_API: { tabs: { list: [{ code: 'dfd', label: 'A' }, { code: 'wbs' }, { code: 'dfd', label: 'B' }] } } };

    assert.deepEqual(ERRORS(dup), ['ui/pages: PAGE_API のタブの code が重なっています。(code=dfd)']);

    const same_code_other_page = {
        PAGE_API: { tabs: { list: [{ code: 'dfd' }] } },
        PAGE_BATCHS: { tabs: { list: [{ code: 'dfd' }] } },
    };

    assert.deepEqual(ERRORS(same_code_other_page), []);
});

test('ui/pages: path・frame: component・component の正しい例が通る', ()=> {
    const pages = {
        PAGE_HELP: { path: '/help', frame: 'component', component: 'Help' },
        PAGE_WBS_NODE: { path: '/wbs/:wbs_id', frame: 'component', component: 'WbsNode' },
        PAGE_MY: { path: ['/my', '/my/:id', '/my/:id/items/:item_id', '/a.b'], frame: 'tabs', tabs: { list: [{ code: 'x', panel: 'AppX' }] } },
        PAGE_ROOT: { path: '/' },
        PAGE_API_PAGE: { path: '/api', frame: 'component', component: 'AppApi' },
        PAGE_PATH_ONLY: { path: '/only' },
    };

    assert.deepEqual(ERRORS(pages), []);
});

test('ui/pages: frame が component なのに component が無い・tabs がある・frame が component でないのに component がある、を止める', ()=> {
    assert.deepEqual(ERRORS({ PAGE_X: { path: '/x', frame: 'component' } }),
                     ['ui/pages: PAGE_X は frame が component なので、component が要ります。']);
    assert.deepEqual(ERRORS({ PAGE_X: { frame: 'component', component: 'X', tabs: { list: [] } } }),
                     ['ui/pages: PAGE_X は frame が component なので、tabs は書けません。']);
    assert.deepEqual(ERRORS({ PAGE_X: { frame: 'tabs', component: 'X' } }),
                     ['ui/pages: PAGE_X の component は、frame が component のときだけ書けます。']);
    assert.deepEqual(ERRORS({ PAGE_X: { component: 'X' } }),
                     ['ui/pages: PAGE_X の component は、frame が component のときだけ書けます。']);
});

test('ui/pages: path が、ページをまたいで・配列の中で重なると止める', ()=> {
    assert.deepEqual(ERRORS({ PAGE_A: { path: '/x' }, PAGE_B: { path: ['/y', '/x'] } }),
                     ['ui/pages: path が重なっています。(path=/x, PAGE_A と PAGE_B)']);
    assert.deepEqual(ERRORS({ PAGE_A: { path: ['/x', '/x'] } }),
                     ['ui/pages: path が重なっています。(path=/x, PAGE_A と PAGE_A)']);
    assert.deepEqual(ERRORS({ PAGE_A: { path: '/x' }, PAGE_B: { path: '/y' } }), []);
});

test('ui/pages: スキーマに合わないときは、ルールのエラーを重ねて出さない', ()=> {
    const errors = ERRORS({ PAGE_API: { tabs: { list: [{ code: 'dfd', lable: 'x' }, { code: 'dfd' }] } } });

    assert.ok(errors.length > 0);
    assert.ok(errors.every(e=> !e.includes('重なっています')), errors.join('\n'));
});

// API: 新しい API は作らない。汎用の API で読み書きできる。
let dir;
let app;

beforeEach(()=> {
    dir = mkdtempSync(join(tmpdir(), 'ihub-ui-pages-'));
    cpSync(EXAMPLE, dir, { recursive: true });
    app = createApp({ data_dir: dir });
});

afterEach(()=> {
    app.stopWatching?.();
    rmSync(dir, { recursive: true, force: true });
});

const request = (path, { method = 'GET', body } = {})=> app.request(path, {
    method,
    headers: { host: 'localhost:4000', ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
});

test('GET /api/data と GET /api/ui/pages は、ファイルが無いとき {} を返す', async ()=> {
    const all = await (await request('/api/data')).json();

    assert.deepEqual(all.collections['ui/pages'], {});

    const res = await request('/api/ui/pages');

    assert.equal(res.status, 200);
    assert.deepEqual((await res.json()).data, {});
});

test('PATCH /api/ui/pages で、ページを足し、null で消せる。合わない形は 400', async ()=> {
    const add = await request('/api/ui/pages', { method: 'PATCH', body: { PAGE_API: { tabs: { list: [{ code: 'help', hidden: true }] } } } });

    assert.equal(add.status, 200);
    assert.deepEqual((await (await request('/api/ui/pages')).json()).data, { PAGE_API: { tabs: { list: [{ code: 'help', hidden: true }] } } });

    const bad = await request('/api/ui/pages', { method: 'PATCH', body: { PAGE_BATCHS: { frame: 'plain' } } });

    assert.equal(bad.status, 400);

    const dup = await request('/api/ui/pages', { method: 'PATCH', body: { PAGE_BATCHS: { tabs: { list: [{ code: 'a' }, { code: 'a' }] } } } });

    assert.equal(dup.status, 400);

    const del = await request('/api/ui/pages', { method: 'PATCH', body: { PAGE_API: null } });

    assert.equal(del.status, 200);
    assert.deepEqual((await (await request('/api/ui/pages')).json()).data, {});
});
