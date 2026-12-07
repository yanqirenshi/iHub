// definitions/menus.js (resolveMenuPages・selectedItemCode・pagePaths) のテスト。(yanqirenshi/iHub#322。node --test で動かす)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PAGE_DEFS } from '../src/definitions/pages.js';
import { pageRoutes } from '../src/definitions/routes.js';
import { pagePaths, resolveMenuPages, selectedItemCode } from '../src/definitions/menus.js';

const collect = ()=> { const list = []; const warn = (m)=> list.push(m); warn.list = list; return warn; };

const item = (code, extra = {})=> ({ code, label: code, ...extra });
const pages_of = (...pages)=> pages.map(([label, ...items])=> ({ label, items }));

// 参照アプリの ACCOUNT_MENUS.js (0.17.0) の項目の、code → url の写し。(page に替えても、作られる url は、これと同じ)
const MENU_URLS_0_17_0 = {
    cockpit: '/', markets: '/markets', business: '/business', design: '/design', screens: '/screens', api: '/api', batchs: '/batchs',
    data: '/data', classes: '/classes', 'external-resources': '/external-resources', 'system-environment': '/system-environment',
    message: '/message', devops: '/devops', scrum: '/scrum', organizations: '/organizations', help: '/help',
    'docs.user-scenario': '/user-scenario', 'docs.customer-journey-map': '/customer-journey-map', 'docs.use-case': '/use-case',
    'docs.systemic-design': '/systemic-design', 'docs.bpmn': '/bpmn', 'docs.screen-transition-diagram': '/screen-transition-diagram',
    'docs.classes': '/class-diagram', 'docs.procedures': '/procedures', 'docs.tm': '/tm', 'docs.er': '/er', 'docs.uml': '/uml', 'docs.pad': '/pad',
    'system-dynamics': '/system-dynamics', ddd: '/ddd', wbs: '/wbs', account: '/account', auth: '/auth',
};

const MENU_PAGES_3C = {
    cockpit: 'PAGE_BRIDGE', markets: 'PAGE_MARKETS', business: 'PAGE_BUSINESS', design: 'PAGE_DESIGN', screens: 'PAGE_SCREENS', api: 'PAGE_API',
    batchs: 'PAGE_BATCHS', data: 'PAGE_DATA', classes: 'PAGE_CLASSES', 'external-resources': 'PAGE_EXTERNAL_RESOURCES',
    'system-environment': 'PAGE_SYSTEMS', message: 'PAGE_MESSAGES', devops: 'PAGE_DEVOPS', scrum: 'PAGE_SCRUM', organizations: 'PAGE_ORGANIZATIONS',
    help: 'PAGE_HELP', 'docs.user-scenario': 'PAGE_DOCS_USER_SCENARIO', 'docs.customer-journey-map': 'PAGE_DOCS_CUSTOMER_JOURNEY_MAP',
    'docs.use-case': 'PAGE_DOCS_USE_CASE', 'docs.systemic-design': 'PAGE_SYSTEMIC_DESIGN', 'docs.bpmn': 'PAGE_BPMN',
    'docs.screen-transition-diagram': 'PAGE_DOCS_SCREEN_TRANSITION_DIAGRAM', 'docs.classes': 'PAGE_DOCS_CLASSES',
    'docs.procedures': 'PAGE_DOCS_PROCEDURES', 'docs.tm': 'PAGE_DOCS_TM', 'docs.er': 'PAGE_DOCS_ER', 'docs.uml': 'PAGE_DOCS_UML', 'docs.pad': 'PAGE_DOCS_PAD',
    'system-dynamics': 'PAGE_SYSTEM_DYNAMICS', ddd: 'PAGE_DDD', wbs: 'PAGE_WBS', account: 'PAGE_ACCOUNT', auth: 'PAGE_AUTH',
};

test('pagePaths: ページの id → 先頭の path。pageRoutes の結果と同じ (重ね方を 2 つ書かない)', ()=> {
    const paths = pagePaths({ defs: PAGE_DEFS });

    assert.equal(paths.get('PAGE_SCRUM'), '/scrum');
    assert.equal(paths.get('PAGE_BRIDGE'), '/');

    const routes = pageRoutes({ defs: PAGE_DEFS });

    for (const [page_id, path] of paths)
        assert.equal(routes.find(r=> r.page_id===page_id).path, path, page_id);

    assert.equal(paths.size, new Set(routes.map(r=> r.page_id)).size);

    // data/ で path を変えると、先頭の path も変わる
    assert.equal(pagePaths({ defs: PAGE_DEFS, data_pages: { PAGE_MARKETS: { path: '/mk' } } }).get('PAGE_MARKETS'), '/mk');
});

test('resolveMenuPages: 参照アプリの項目を page にすると、作られる url が、いまの url と全部同じ (33 項目)', ()=> {
    assert.deepEqual(Object.keys(MENU_PAGES_3C).sort(), Object.keys(MENU_URLS_0_17_0).sort());
    assert.equal(Object.keys(MENU_PAGES_3C).length, 33);

    const warn = collect();
    const pages = resolveMenuPages(pages_of(['iHub', ...Object.entries(MENU_PAGES_3C).map(([code, page])=> item(code, { page }))]), { defs: PAGE_DEFS, warn });

    assert.equal(warn.list.length, 0, warn.list.join(' / '));
    assert.deepEqual(Object.fromEntries(pages[0].items.map(i=> [i.code, i.url])), MENU_URLS_0_17_0);
});

test('resolveMenuPages: url だけの項目は、そのまま。page だけの項目は、path から url を作る。両方あるときは page が先', ()=> {
    const warn = collect();
    const input = pages_of(['iHub', item('a', { url: '/a' }), item('b', { page: 'PAGE_DATA' }), item('c', { page: 'PAGE_DATA', url: '/old' })]);
    const [page] = resolveMenuPages(input, { defs: PAGE_DEFS, warn });

    assert.deepEqual(page.items.map(i=> [i.code, i.url]), [['a', '/a'], ['b', '/data'], ['c', '/data']]);
    assert.deepEqual(page.items[0], input[0].items[0]);
    assert.equal(warn.list.length, 0);
});

test('resolveMenuPages: data/ で path を変えたページは、新しい path が url になる', ()=> {
    const [page] = resolveMenuPages(pages_of(['iHub', item('markets', { page: 'PAGE_MARKETS' })]),
                                    { defs: PAGE_DEFS, data_pages: { PAGE_MARKETS: { path: '/mk' } }, warn: ()=> assert.fail('警告が出た') });

    assert.equal(page.items[0].url, '/mk');
});

test('resolveMenuPages: 解けない page (無い id・path が無い・パラメータ・文字列でない) は、url があればそれ、無ければ warn を出して外す', ()=> {
    const defs = { ...PAGE_DEFS, PAGE_NOPATH: { frame: 'tabs', tabs: { selected: null, list: [] } } };
    const cases = {
        '無い id': { page: 'PAGE_NONE' },
        'path が無い': { page: 'PAGE_NOPATH' },
        '先頭の path にパラメータ': { page: 'PAGE_WBS_NODE' },
        '文字列でない': { page: 3 },
    };

    for (const [name, extra] of Object.entries(cases)) {
        const w1 = collect();
        const [a] = resolveMenuPages(pages_of(['iHub', item('x', { ...extra, url: '/fallback' })]), { defs, warn: w1 });

        assert.equal(a.items[0].url, '/fallback', name);
        assert.equal(w1.list.length, 0, name);

        const w2 = collect();
        const [b] = resolveMenuPages(pages_of(['iHub', item('x', extra), item('y', { url: '/y' })]), { defs, warn: w2 });

        assert.deepEqual(b.items.map(i=> i.code), ['y'], name);
        assert.equal(w2.list.length, 1, name);
        assert.ok(w2.list[0].includes('x'), name);
    }
});

test('resolveMenuPages: page も url も無い項目は、warn を出して外す。ページの label・もとのページは、そのまま', ()=> {
    const warn = collect();
    const input = pages_of(['Docs', item('a'), item('b', { url: '/b' })]);
    const before = JSON.stringify(input);
    const out = resolveMenuPages(input, { defs: PAGE_DEFS, warn });

    assert.equal(out[0].label, 'Docs');
    assert.deepEqual(out[0].items.map(i=> i.code), ['b']);
    assert.equal(warn.list.length, 1);
    assert.equal(JSON.stringify(input), before);
});

test('resolveMenuPages: page を書いた項目が無いときは、ページの定義を引かない。pages が配列でないときは []', ()=> {
    const out = resolveMenuPages(pages_of(['iHub', item('a', { url: '/a' })]), { warn: ()=> assert.fail('警告が出た') });

    assert.equal(out[0].items[0].url, '/a');
    assert.deepEqual(resolveMenuPages(undefined), []);
});

// ---- 強調 ----

const MENU = pages_of(
    ['iHub', item('markets', { page: 'PAGE_MARKETS', url: '/markets' }), item('wbs', { page: 'PAGE_WBS', url: '/wbs' }), item('classes', { page: 'PAGE_CLASSES', url: '/classes' })],
    ['Docs', item('docs.classes', { page: 'PAGE_DOCS_CLASSES', url: '/class-diagram' }), item('docs.er', { url: '/er' })],
    ['Etc', item('wbs', { page: 'PAGE_WBS', url: '/wbs' }), item('etc.a', { page: 'PAGE_WBS', url: '/wbs' })],
);

test('selectedItemCode: ページの id が、page と同じ項目を選ぶ (URL より先)', ()=> {
    assert.equal(selectedItemCode(MENU, { pathname: '/classes', page_id: 'PAGE_DOCS_CLASSES', current_label: 'iHub' }), 'docs.classes');
    // data/ で path を変えたページ: URL の頭は項目の url と合わないが、id で見つかる
    assert.equal(selectedItemCode(MENU, { pathname: '/mk', page_id: 'PAGE_MARKETS', current_label: 'iHub' }), 'markets');
});

test('selectedItemCode: 同じページを指す項目が 2 つ以上のとき、開いているメニューのページの項目を選ぶ。code が同じなら、どちらでも同じ code', ()=> {
    assert.equal(selectedItemCode(MENU, { pathname: '/wbs', page_id: 'PAGE_WBS', current_label: 'iHub' }), 'wbs');
    assert.equal(selectedItemCode(MENU, { pathname: '/wbs', page_id: 'PAGE_WBS', current_label: 'Etc' }), 'wbs');
    assert.equal(selectedItemCode(MENU, { pathname: '/wbs', page_id: 'PAGE_WBS', current_label: 'Docs' }), 'wbs');
});

test('selectedItemCode: メニューに無いページ (/wbs/1025) は、id で見つからず、URL の頭で決まる。(いまと同じ)', ()=> {
    assert.equal(selectedItemCode(MENU, { pathname: '/wbs/1025', page_id: 'PAGE_WBS_NODE', current_label: 'iHub' }), 'wbs');
    assert.equal(selectedItemCode(MENU, { pathname: '/er', page_id: null, current_label: 'iHub' }), 'docs.er');
});

test('selectedItemCode: ページの id が無い (手書きの Route) ときは、URL の頭。url だけの項目も見つかる', ()=> {
    assert.equal(selectedItemCode(MENU, { pathname: '/business/xxx', current_label: 'iHub' }), 'markets');   // どの項目にも合わない → 先頭
    assert.equal(selectedItemCode(MENU, { pathname: '/er' }), 'docs.er');
    assert.equal(selectedItemCode(MENU, { pathname: '/classes' }), 'classes');
});

test('selectedItemCode: どれにも合わないときは先頭の項目。項目が無いときは undefined', ()=> {
    assert.equal(selectedItemCode(MENU, { pathname: '/nothing', page_id: 'PAGE_NONE', current_label: 'iHub' }), 'markets');
    assert.equal(selectedItemCode(pages_of(['iHub']), { pathname: '/' }), undefined);
    assert.equal(selectedItemCode(MENU), 'markets');   // pathname の既定は /。どの項目にも合わないので、先頭
});

test('selectedItemCode: 個人の設定で隠した項目のページは、先頭の項目 (menubook は、メニューにない code で落ちる)', ()=> {
    const hidden = pages_of(['iHub', item('markets', { page: 'PAGE_MARKETS', url: '/markets' })]);

    assert.equal(selectedItemCode(hidden, { pathname: '/data', page_id: 'PAGE_DATA', current_label: 'iHub' }), 'markets');
});
