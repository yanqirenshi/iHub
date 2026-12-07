// definitions/routes.js (pageRoutes) のテスト。(yanqirenshi/iHub#316。node --test で動かす)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { pageRoutes } from '../src/definitions/routes.js';

const collect = ()=> { const list = []; const warn = (m)=> list.push(m); warn.list = list; return warn; };

const DEFS = {
    PAGE_A: { path: '/a', frame: 'tabs', tabs: { selected: 'x', list: [{ code: 'x', label: 'X', panel: 'Wbs' }] } },
    PAGE_B: { path: ['/b', '/b/:id'], frame: 'tabs', tabs: { selected: 'x', list: [] } },
    PAGE_C: { path: '/c', frame: 'component', component: 'Help' },
    PAGE_NOPATH: { frame: 'tabs', tabs: { selected: 'x', list: [] } },
};

test('pageRoutes: defs だけ。path のあるページが、並びどおりに 1 path 1 件になる。path の無いページは、作らない', ()=> {
    const warn = collect();

    assert.deepEqual(pageRoutes({ defs: DEFS, warn }), [
        { path: '/a', page_id: 'PAGE_A', frame: 'tabs', component: null },
        { path: '/b', page_id: 'PAGE_B', frame: 'tabs', component: null },
        { path: '/b/:id', page_id: 'PAGE_B', frame: 'tabs', component: null },
        { path: '/c', page_id: 'PAGE_C', frame: 'component', component: 'Help' },
    ]);
    assert.equal(warn.list.length, 0);
});

test('pageRoutes: 何も渡さない・data_pages が崩れていても、例外にしない', ()=> {
    assert.deepEqual(pageRoutes(), []);

    for (const data_pages of [undefined, null, [], 'x', 3])
        assert.equal(pageRoutes({ defs: DEFS, data_pages, warn: ()=> {} }).length, 4);
});

test('pageRoutes: data/ で、新しいページを足せる (frame の既定は tabs)。既定のページの path を変えられる', ()=> {
    const routes = pageRoutes({
        defs: DEFS,
        data_pages: {
            PAGE_MY: { path: '/my', tabs: { list: [{ code: 'w', panel: 'Wbs' }] } },
            PAGE_A: { path: '/a2' },
            PAGE_NOPATH: { path: '/nopath' },
            PAGE_NEW_COMPONENT: { path: '/new', frame: 'component', component: 'AppHome' },
        },
        warn: ()=> assert.fail('警告が出た'),
    });

    assert.deepEqual(routes.map(r=> [r.path, r.page_id, r.frame, r.component]), [
        ['/a2', 'PAGE_A', 'tabs', null],
        ['/b', 'PAGE_B', 'tabs', null],
        ['/b/:id', 'PAGE_B', 'tabs', null],
        ['/c', 'PAGE_C', 'component', 'Help'],
        ['/nopath', 'PAGE_NOPATH', 'tabs', null],
        ['/my', 'PAGE_MY', 'tabs', null],
        ['/new', 'PAGE_NEW_COMPONENT', 'component', 'AppHome'],
    ]);
});

test('pageRoutes: data/ で、component のページの部品を替えられる。frame を tabs にすると、タブのページになる', ()=> {
    const [, , , c] = pageRoutes({ defs: DEFS, data_pages: { PAGE_C: { frame: 'component', component: 'AppHelp' } } });

    assert.deepEqual(c, { path: '/c', page_id: 'PAGE_C', frame: 'component', component: 'AppHelp' });

    const tabs = pageRoutes({ defs: DEFS, data_pages: { PAGE_C: { frame: 'tabs' } } }).find(r=> r.page_id==='PAGE_C');

    assert.deepEqual(tabs, { path: '/c', page_id: 'PAGE_C', frame: 'tabs', component: null });
});

test('pageRoutes: path の重なりは、先のページを残して warn を出す。(既定どうし・data/ が既定の path を取るとき・同じページの中)', ()=> {
    const warn = collect();
    const routes = pageRoutes({
        defs: DEFS,
        data_pages: { PAGE_NEW: { path: ['/a', '/n', '/n'] } },
        warn,
    });

    assert.deepEqual(routes.filter(r=> r.page_id==='PAGE_NEW').map(r=> r.path), ['/n']);
    assert.equal(routes.filter(r=> r.path==='/a').length, 1);
    assert.equal(routes.find(r=> r.path==='/a').page_id, 'PAGE_A');
    assert.equal(warn.list.length, 2, warn.list.join(' / '));
    assert.ok(warn.list.every(m=> m.includes('先に使っている')));
});

test('pageRoutes: /api/ で始まる path・書き方の違う path は、data/ から入らない (normalizePage が捨てて warn)', ()=> {
    const warn = collect();
    const routes = pageRoutes({ defs: {}, data_pages: { PAGE_X: { path: '/api/x' }, PAGE_Y: { path: 'y' }, PAGE_Z: { path: '/z' } }, warn });

    assert.deepEqual(routes.map(r=> r.path), ['/z']);
    assert.equal(warn.list.length, 2);
});

test('pageRoutes: component が無い frame: component は、warn を出して、ルートにしない', ()=> {
    const warn = collect();
    const routes = pageRoutes({ defs: {}, data_pages: { PAGE_X: { path: '/x', frame: 'component' }, PAGE_Y: { path: '/y' } }, warn });

    assert.deepEqual(routes.map(r=> r.path), ['/y']);
    assert.equal(warn.list.length, 1);
    assert.match(warn.list[0], /component がありません/);
});

test('pageRoutes: 設定のページ (config_pages) は、既定より強く、data/ より弱い', ()=> {
    const routes = pageRoutes({
        defs: DEFS,
        config_pages: { PAGE_A: { path: '/a-config' }, PAGE_C: { component: 'ConfigHelp' } },
        data_pages: { PAGE_C: { frame: 'component', component: 'DataHelp' } },
    });

    assert.equal(routes.find(r=> r.page_id==='PAGE_A').path, '/a-config');
    assert.equal(routes.find(r=> r.page_id==='PAGE_C').component, 'DataHelp');
});

test('pageRoutes: defs・config・data_pages の値は、書き換えない', ()=> {
    const data_pages = { PAGE_MY: { path: ['/my'] } };
    const before = JSON.stringify([DEFS, data_pages]);

    pageRoutes({ defs: DEFS, data_pages });
    assert.equal(JSON.stringify([DEFS, data_pages]), before);
});

test('pageRoutes: 合わない組み合わせは、画面が警告を出して、捨てる。(tabs と component の同居・component だけで frame が無い)', ()=> {
    const warn = collect();
    const routes = pageRoutes({
        defs: DEFS,
        data_pages: {
            PAGE_C: { tabs: { list: [{ code: 'z' }] } },                         // frame が component のページに、tabs だけ書く … 部品のまま (frame は既定のまま component)
            PAGE_NEW: { path: '/new', frame: 'component', component: 'AppX', tabs: { list: [] } },
            PAGE_A: { component: 'Help' },                                         // 既定の tabs のページに、component だけ … 捨てて、tabs のまま
        },
        warn,
    });

    assert.equal(routes.find(r=> r.page_id==='PAGE_C').frame, 'component');
    assert.equal(routes.find(r=> r.page_id==='PAGE_NEW').frame, 'component');
    assert.deepEqual(routes.find(r=> r.page_id==='PAGE_A'), { path: '/a', page_id: 'PAGE_A', frame: 'tabs', component: null });
    assert.equal(warn.list.filter(m=> m.includes('PAGE_NEW')).length, 1);
    assert.equal(warn.list.filter(m=> m.includes('PAGE_A')).length, 1);
});
