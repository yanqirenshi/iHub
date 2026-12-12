// local/pages (自分だけのタブの表示と並び) と、tabs.order のテスト。(yanqirenshi/iHub#328 の 4-B。node --test で動かす)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { mergeTabs, normalizePage, normalizeLocalPage, pageTabs, pageTabsWithSources, isProtectedTab, PROTECTED_TABS, checkLocalPages } from '../src/definitions/tabs.js';
import { pageRoutes } from '../src/definitions/routes.js';
import { pageDefinitions } from '../src/definitions/provenance.js';
import { PAGE_DEFS } from '../src/definitions/pages.js';
import {
    startDraft, hideTab, showTab, moveTab, selectTab, canHide, canMove,
    draftToLocalPage, checkLocalPage, localPagePatch, draftChanged, saveErrorMessage,
} from '../src/definitions/localPages.js';

const codes = (tabs)=> tabs.list.map(t=> t.code);
const collect = ()=> { const log = []; const warn = (m)=> log.push(m); return { log, warn }; };

const DEF = { selected: 'a', list: [{ code: 'a', label: 'A' }, { code: 'b', label: 'B' }, { code: 'c', label: 'C' }] };

// ---- mergeTabs の order ----

test('mergeTabs: order は、重ねたあとの並びにする。書いていないタブは、後ろに、元の並びで', ()=> {
    const { log, warn } = collect();

    assert.deepEqual(codes(mergeTabs(DEF, { order: ['c', 'a', 'b'] }, warn)), ['c', 'a', 'b']);
    assert.deepEqual(codes(mergeTabs(DEF, { order: ['c'] }, warn)), ['c', 'a', 'b']);
    assert.deepEqual(codes(mergeTabs(DEF, { order: ['b', 'a'] }, warn)), ['b', 'a', 'c']);
    assert.deepEqual(codes(mergeTabs(DEF, { order: [] }, warn)), ['a', 'b', 'c']);
    assert.deepEqual(log, []);
});

test('mergeTabs: order は、足したタブにも掛かる。タブの中身は、変わらない', ()=> {
    const tabs = mergeTabs(DEF, { list: [{ code: 'd', label: 'D' }], order: ['d', 'b'] });

    assert.deepEqual(tabs.list, [{ code: 'd', label: 'D' }, { code: 'b', label: 'B' }, { code: 'a', label: 'A' }, { code: 'c', label: 'C' }]);
});

test('mergeTabs: order に、無い code・重なった code・文字でないものがあると、読み飛ばして warn', ()=> {
    const { log, warn } = collect();

    assert.deepEqual(codes(mergeTabs(DEF, { order: ['x', 'c', 'c', 7, null, 'a'] }, warn)), ['c', 'a', 'b']);
    assert.equal(log.length, 4);
    assert.ok(log.some(m=> m.includes('x') && m.includes('ないので')));
    assert.ok(log.some(m=> m.includes('重なっている')));
    assert.equal(log.filter(m=> m.includes('文字列ではない')).length, 2);
});

test('mergeTabs: order が配列でないと、order ごと読み飛ばして warn。並びは変わらない', ()=> {
    for (const order of ['c', {}, 1, null]) {
        const { log, warn } = collect();
        const expected = order===null ? [] : ['warn'];

        assert.deepEqual(codes(mergeTabs(DEF, { order }, warn)), ['a', 'b', 'c']);
        // null は、order が無いのと同じ扱い (undefined 以外は、配列でないので warn)
        assert.equal(log.length, 1, JSON.stringify(order));
    }
});

test('mergeTabs: 同じ段で hidden にしたタブの code が order にあっても、warn しない', ()=> {
    const { log, warn } = collect();

    assert.deepEqual(codes(mergeTabs(DEF, { list: [{ code: 'b', hidden: true }], order: ['c', 'b', 'a'] }, warn)), ['c', 'a']);
    assert.deepEqual(log, []);
});

test('mergeTabs: 並べたあと、初めのタブが無ければ、並べたあとの先頭になる', ()=> {
    const tabs = mergeTabs(DEF, { list: [{ code: 'a', hidden: true }], order: ['c', 'b'] });

    assert.equal(tabs.selected, 'c');
    assert.equal(mergeTabs(DEF, { order: ['c', 'a'], selected: 'b' }).selected, 'b');
});

test('mergeTabs: order を書かなければ、これまでと同じ結果で、warn も出ない', ()=> {
    const { log, warn } = collect();
    const override = { selected: 'b', list: [{ code: 'a', label: 'AA' }, { code: 'c', hidden: true }, { code: 'z', label: 'Z' }] };

    assert.deepEqual(mergeTabs(DEF, override, warn), { selected: 'b', list: [{ code: 'a', label: 'AA' }, { code: 'b', label: 'B' }, { code: 'z', label: 'Z' }] });
    assert.deepEqual(log, []);
    assert.equal(mergeTabs(DEF, undefined, warn), DEF);
});

// ---- normalizePage の order ----

test('normalizePage: tabs.order を読む。合わない所は捨てて warn', ()=> {
    const { log, warn } = collect();

    assert.deepEqual(normalizePage({ tabs: { order: ['a', 'b'] } }, 'PAGE_X', warn), { tabs: { order: ['a', 'b'] } });
    assert.deepEqual(log, []);

    assert.deepEqual(normalizePage({ tabs: { order: ['a', 'A', 1, 'a', '-b', 'c'] } }, 'PAGE_X', warn), { tabs: { order: ['a', 'c'] } });
    assert.equal(log.length, 4);

    assert.deepEqual(normalizePage({ tabs: { order: 'a' } }, 'PAGE_X', warn), { tabs: {} });
    assert.ok(log.at(-1).includes('配列ではない'));
});

test('normalizePage: 知らない tabs の項目は、これまでどおり捨てて warn (order は、知っている項目になった)', ()=> {
    const { log, warn } = collect();

    assert.deepEqual(normalizePage({ tabs: { orders: [] } }, 'PAGE_X', warn), { tabs: {} });
    assert.equal(log.length, 1);
});

// ---- normalizeLocalPage ----

test('normalizeLocalPage: tabs の selected・order・list の { code, hidden } だけ読む', ()=> {
    const { log, warn } = collect();
    const page = { tabs: { selected: 'b', order: ['b', 'a'], list: [{ code: 'c', hidden: true }, { code: 'd' }] } };

    assert.deepEqual(normalizeLocalPage(page, 'PAGE_X', warn), { tabs: { selected: 'b', order: ['b', 'a'], list: [{ code: 'c', hidden: true }, { code: 'd' }] } });
    assert.deepEqual(log, []);
});

test('normalizeLocalPage: 書けないもの (path・frame・component・label・panel・props) は、捨てて warn', ()=> {
    const { log, warn } = collect();
    const page = { path: '/x', frame: 'component', component: 'Help', tabs: { list: [{ code: 'a', hidden: true, label: 'X', panel: 'Wbs', props: {} }] } };

    assert.deepEqual(normalizeLocalPage(page, 'PAGE_X', warn), { tabs: { list: [{ code: 'a', hidden: true }] } });
    assert.equal(log.length, 6);
    assert.ok(log.every(m=> m.startsWith('local/pages PAGE_X')), log.join('\n'));
    assert.ok(log.some(m=> m.includes('path')));
});

test('normalizeLocalPage: 形の崩れたものは、落ちずに、描けるものだけにする', ()=> {
    const quiet = ()=> {};

    assert.equal(normalizeLocalPage('x', 'PAGE_X', quiet), null);
    assert.equal(normalizeLocalPage([], 'PAGE_X', quiet), null);
    assert.equal(normalizeLocalPage({}, 'bad_id', quiet), null);
    assert.deepEqual(normalizeLocalPage({ tabs: 'x' }, 'PAGE_X', quiet), {});
    assert.deepEqual(normalizeLocalPage({ tabs: { list: 'x', selected: '', order: {} } }, 'PAGE_X', quiet), { tabs: {} });
    assert.deepEqual(normalizeLocalPage({ tabs: { list: [null, 1, { hidden: true }, { code: 'A' }, { code: 'a', hidden: false }] } }, 'PAGE_X', quiet), { tabs: { list: [{ code: 'a' }] } });
});

// ---- pageTabs に local を重ねる ----

const CONFIG_TABS = { PAGE_DATA: { list: [{ code: 'wbs', label: '作業' }] } };
const DATA_PAGES = { PAGE_DATA: { tabs: { list: [{ code: 'help', hidden: true }] } } };
const args = (local_pages, extra = {})=> ({ defs: PAGE_DEFS, config_tabs: CONFIG_TABS, data_pages: DATA_PAGES, local_pages, warn: ()=> {}, ...extra });

test('pageTabs: 重ねる順は、既定 → 設定 → data/ → local/。local がいちばん強い', ()=> {
    // 既定: er-diagram, wbs, help / 設定: wbs の label / data/: help を隠す / local: 並びと、初めのタブ
    assert.deepEqual(codes(pageTabs('PAGE_DATA', args(undefined))), ['er-diagram', 'wbs']);
    assert.equal(pageTabs('PAGE_DATA', args(undefined)).list[1].label, '作業');

    const tabs = pageTabs('PAGE_DATA', args({ PAGE_DATA: { tabs: { order: ['wbs', 'er-diagram'], selected: 'wbs' } } }));

    assert.deepEqual(codes(tabs), ['wbs', 'er-diagram']);
    assert.equal(tabs.selected, 'wbs');
    assert.equal(tabs.list[0].label, '作業');
    assert.equal(tabs.list[0].panel, 'Wbs');
});

test('pageTabs: local/pages が、無い・空・形の崩れたとき、無いのと同じ結果で、警告も出ない', ()=> {
    for (const id of Object.keys(PAGE_DEFS)) {
        const { log, warn } = collect();
        const none = pageTabs(id, args(undefined, { warn }));

        for (const local of [null, {}, { [id]: undefined }, [], 'x', 1, { OTHER_PAGE: { tabs: { order: ['x'] } } }, { [id]: {} }, { [id]: { tabs: {} } }, { [id]: { tabs: { list: [], order: [] } } }]) {
            assert.deepEqual(pageTabs(id, args(local, { warn })), none, `${id} ${JSON.stringify(local)}`);
        }

        assert.deepEqual(log, [], id);
    }
});

test('pageTabs: local/pages の hidden で隠し、hidden でない項目では、タブを足せない', ()=> {
    const { log, warn } = collect();
    const tabs = pageTabs('PAGE_DATA', args({ PAGE_DATA: { tabs: { list: [{ code: 'wbs', hidden: true }, { code: 'new-tab' }, { code: 'er-diagram' }] } } }, { warn }));

    assert.deepEqual(codes(tabs), ['er-diagram']);
    assert.equal(tabs.selected, 'er-diagram');
    assert.deepEqual(tabs.list[0], PAGE_DEFS.PAGE_DATA.tabs.list[0]);
    assert.ok(log.some(m=> m.includes('new-tab') && m.includes('ないので')), log.join('\n'));
});

test('pageTabs: local の order・hidden の code が、前の段で隠れたタブでも、warn しない。どこにも無い code は warn', ()=> {
    const { log, warn } = collect();

    // help は data/ で隠している
    pageTabs('PAGE_DATA', args({ PAGE_DATA: { tabs: { order: ['help', 'wbs'], list: [{ code: 'help', hidden: true }] } } }, { warn }));
    assert.deepEqual(log, []);

    pageTabs('PAGE_DATA', args({ PAGE_DATA: { tabs: { order: ['nothing'], list: [{ code: 'nothing2', hidden: true }] } } }, { warn }));
    assert.equal(log.length, 2);
});

test('pageTabs: すべてのタブを隠すことはできない。hidden を全部読み飛ばして、warn', ()=> {
    const { log, warn } = collect();
    const all = PAGE_DEFS.PAGE_BATCHS.tabs.list.map(t=> ({ code: t.code, hidden: true }));
    const tabs = pageTabs('PAGE_BATCHS', { defs: PAGE_DEFS, local_pages: { PAGE_BATCHS: { tabs: { list: all, order: ['help', 'wbs'] } } }, warn });

    assert.deepEqual(codes(tabs), ['help', 'wbs']);
    assert.equal(tabs.selected, 'wbs');
    assert.ok(log.some(m=> m.includes('すべてのタブを隠す')), log.join('\n'));

    // 1 つ残れば隠せる
    assert.deepEqual(codes(pageTabs('PAGE_BATCHS', { defs: PAGE_DEFS, local_pages: { PAGE_BATCHS: { tabs: { list: [all[0]] } } }, warn })), ['help']);
});

test('pageTabs: 初めのタブ (selected) が、隠れたタブ・無いタブを指すときは、selected を読み飛ばして warn。残っていれば、前の段の selected を使う', ()=> {
    const { log, warn } = collect();
    const opts = (tabs)=> ({ defs: PAGE_DEFS, local_pages: { PAGE_DATA: { tabs } }, warn });

    // 既定の selected は er-diagram
    assert.equal(pageTabs('PAGE_DATA', opts({ selected: 'wbs', list: [{ code: 'wbs', hidden: true }] })).selected, 'er-diagram');
    assert.equal(pageTabs('PAGE_DATA', opts({ selected: 'nothing' })).selected, 'er-diagram');
    assert.equal(log.length, 2);

    // 前の selected のタブを隠したときは、並べたあとの先頭
    assert.equal(pageTabs('PAGE_DATA', opts({ list: [{ code: 'er-diagram', hidden: true }], order: ['help', 'wbs'] })).selected, 'help');
});

test('pageTabs: Pages タブ (PAGE_ACCOUNT の pages) は、local/pages で隠そうとしても、隠れない', ()=> {
    assert.deepEqual(PROTECTED_TABS, { PAGE_ACCOUNT: ['pages'] });
    assert.equal(isProtectedTab('PAGE_ACCOUNT', 'pages'), true);
    assert.equal(isProtectedTab('PAGE_ACCOUNT', 'menus'), false);
    assert.equal(isProtectedTab('PAGE_DATA', 'pages'), false);

    const { log, warn } = collect();
    const tabs = pageTabs('PAGE_ACCOUNT', { defs: PAGE_DEFS, local_pages: { PAGE_ACCOUNT: { tabs: { list: [{ code: 'pages', hidden: true }, { code: 'menus', hidden: true }] } } }, warn });

    assert.deepEqual(codes(tabs), ['operators', 'pages']);
    assert.equal(tabs.selected, 'operators');
    assert.ok(log.some(m=> m.includes('pages') && m.includes('隠せません')), log.join('\n'));

    // 全部隠そうとしても、Pages タブは残る
    const all = pageTabs('PAGE_ACCOUNT', { defs: PAGE_DEFS, local_pages: { PAGE_ACCOUNT: { tabs: { list: ['menus', 'operators', 'pages'].map(code=> ({ code, hidden: true })) } } }, warn: ()=> {} });

    assert.deepEqual(codes(all), ['pages']);
    assert.equal(all.selected, 'pages');
});

test('pageTabs: 形の崩れた local/pages でも、Pages タブには行ける', ()=> {
    const quiet = ()=> {};

    for (const local of [
        { PAGE_ACCOUNT: 'x' },
        { PAGE_ACCOUNT: [] },
        { PAGE_ACCOUNT: { tabs: 'x' } },
        { PAGE_ACCOUNT: { tabs: { list: 'pages' } } },
        { PAGE_ACCOUNT: { tabs: { list: [null, { code: 'pages', hidden: 'yes' }, { code: 1 }] } } },
        { PAGE_ACCOUNT: { tabs: { order: 'pages', selected: 5 } } },
        { PAGE_ACCOUNT: { tabs: { order: [null, {}, 'nothing', 'pages', 'pages'], list: [{ code: 'pages', hidden: true, extra: 1 }] } } },
        { PAGE_ACCOUNT: { path: '/gone', frame: 'component', component: 'Help' } },
        null, 'garbage', [], 12,
    ]) {
        const tabs = pageTabs('PAGE_ACCOUNT', { defs: PAGE_DEFS, local_pages: local, warn: quiet });

        assert.ok(codes(tabs).includes('pages'), JSON.stringify(local));
        assert.ok(tabs.list.length > 0);
        assert.ok(tabs.selected && codes(tabs).includes(tabs.selected));
    }
});

test('ルート (pageRoutes) は、local/pages を見ない。path・frame・component は、local に書いても変わらない', ()=> {
    const before = pageRoutes({ defs: PAGE_DEFS, data_pages: DATA_PAGES, warn: ()=> {} });

    // pageRoutes は local_pages を受け取らない。渡しても、無視する
    assert.deepEqual(pageRoutes({ defs: PAGE_DEFS, data_pages: DATA_PAGES, local_pages: { PAGE_DATA: { path: '/x' } }, warn: ()=> {} }), before);
    assert.ok(before.some(r=> r.path==='/data'));
});

test('pageTabsWithSources: local の段の出どころ (hidden・order)', ()=> {
    const { sources } = pageTabsWithSources('PAGE_DATA', args({ PAGE_DATA: { tabs: { order: ['wbs', 'er-diagram'], list: [{ code: 'er-diagram', hidden: true }] } } }));

    assert.deepEqual(sources.hidden, [{ code: 'help', source: 'data' }, { code: 'er-diagram', source: 'local' }]);
    assert.equal(sources.order, 'local');
    assert.equal(sources.selected, 'local');
    assert.equal(pageTabsWithSources('PAGE_DATA', args(undefined)).sources.order, null);
    assert.equal(pageTabsWithSources('PAGE_DATA', args({ PAGE_DATA: { tabs: { selected: 'wbs' } } })).sources.order, null);

    const data_order = pageTabsWithSources('PAGE_DATA', { defs: PAGE_DEFS, data_pages: { PAGE_DATA: { tabs: { order: ['wbs'] } } }, local_pages: { PAGE_DATA: { tabs: { selected: 'help' } } } });

    assert.equal(data_order.sources.order, 'data');
    assert.equal(data_order.sources.selected, 'local');
});

// ---- 出どころ (pageDefinitions) ----

test('pageDefinitions: local の段が layers・hidden・order_source に出る。local にしか無いページ id は、並べない', ()=> {
    const local_pages = { PAGE_DATA: { tabs: { order: ['wbs', 'er-diagram'], list: [{ code: 'er-diagram', hidden: true }] } }, PAGE_ONLY_LOCAL: { tabs: { order: ['a'] } } };
    const pages = pageDefinitions({ defs: PAGE_DEFS, config_tabs: CONFIG_TABS, data_pages: DATA_PAGES, local_pages });
    const data = pages.find(p=> p.page_id==='PAGE_DATA');

    assert.deepEqual(data.layers, ['defs', 'config', 'data', 'local']);
    assert.equal(data.origin, 'defs');
    assert.equal(data.tabs.order_source, 'local');
    assert.deepEqual(data.tabs.list.map(t=> t.code), ['wbs']);
    assert.deepEqual(data.tabs.hidden, [{ code: 'help', source: 'data' }, { code: 'er-diagram', source: 'local' }]);
    assert.equal(pages.some(p=> p.page_id==='PAGE_ONLY_LOCAL'), false);

    const account = pages.find(p=> p.page_id==='PAGE_ACCOUNT');

    assert.deepEqual(account.tabs.list.map(t=> [t.code, t.protected]), [['menus', false], ['operators', false], ['pages', true]]);
    assert.deepEqual(account.layers, ['defs']);
});

test('pageDefinitions: local_pages が無いとき、いままでと同じ (local の印が出ない)', ()=> {
    const none = pageDefinitions({ defs: PAGE_DEFS, config_tabs: CONFIG_TABS, data_pages: DATA_PAGES });

    for (const local of [undefined, null, {}, [], 'x'])
        assert.deepEqual(pageDefinitions({ defs: PAGE_DEFS, config_tabs: CONFIG_TABS, data_pages: DATA_PAGES, local_pages: local }), none);

    assert.ok(none.every(p=> !p.layers.includes('local') && p.tabs.order_source===null));
});

// ---- 編集の下書き ----

const view = (page_id, local_pages)=> {
    const opts = { defs: PAGE_DEFS, config_tabs: CONFIG_TABS, data_pages: DATA_PAGES, warn: ()=> {} };

    return { base: pageTabsWithSources(page_id, opts), effective: pageTabsWithSources(page_id, { ...opts, local_pages }) };
};

test('下書き: 始めは、いまの表示のとおり。変えていなければ、保存するものは無い', ()=> {
    const v = view('PAGE_BATCHS');
    const draft = startDraft('PAGE_BATCHS', v);

    assert.deepEqual(draft, { page_id: 'PAGE_BATCHS', order: ['wbs', 'help'], hidden: [], selected: 'wbs' });
    assert.equal(draftToLocalPage(v.base, draft), null);
    assert.equal(draftChanged(v.base, v.effective, draft), false);
});

test('下書き: 隠す・出す・動かす・初めに開く、と、保存する差分', ()=> {
    const v = view('PAGE_ACCOUNT');
    let draft = startDraft('PAGE_ACCOUNT', v);

    assert.deepEqual(draft.order, ['menus', 'operators', 'pages']);

    // 動かす (隠せないタブは、動かさない・出ているタブの端は動かせない)
    assert.equal(canMove(draft, 'pages', -1), false);
    assert.equal(canMove(draft, 'menus', -1), false);
    assert.equal(canMove(draft, 'operators', 1), true);
    assert.equal(moveTab(draft, 'pages', -1), draft);
    assert.equal(moveTab(draft, 'menus', -1), draft);

    draft = moveTab(draft, 'operators', -1);
    assert.deepEqual(draft.order, ['operators', 'menus', 'pages']);
    assert.deepEqual(draftToLocalPage(v.base, draft), { tabs: { order: ['operators', 'menus', 'pages'] } });
    assert.equal(draftChanged(v.base, v.effective, draft), true);

    // 隠す (Pages タブは隠せない)
    assert.equal(canHide(draft, 'pages'), false);
    assert.equal(hideTab(draft, 'pages'), draft);

    draft = hideTab(draft, 'menus');
    assert.deepEqual(draft.hidden, ['menus']);
    // 初めのタブ (menus) を隠したので、出ている先頭になる
    assert.equal(draft.selected, 'operators');
    // 出ているタブの並び (operators, pages) は、既定のまま (menus を除いた並び) なので、order は書かない
    assert.deepEqual(draftToLocalPage(v.base, draft), { tabs: { list: [{ code: 'menus', hidden: true }] } });

    // 隠れたタブは、動かせない・初めのタブにできない
    assert.equal(canMove(draft, 'menus', 1), false);
    assert.equal(selectTab(draft, 'menus'), draft);

    // 初めのタブを選ぶ
    draft = selectTab(draft, 'pages');
    assert.deepEqual(draftToLocalPage(v.base, draft).tabs.selected, 'pages');

    // 出す
    draft = showTab(draft, 'menus');
    assert.deepEqual(draft.hidden, []);
});

test('下書き: 最後の 1 つは隠せない', ()=> {
    let draft = startDraft('PAGE_BATCHS', view('PAGE_BATCHS'));

    assert.equal(canHide(draft, 'wbs'), true);
    draft = hideTab(draft, 'wbs');
    assert.equal(canHide(draft, 'help'), false);
    assert.equal(hideTab(draft, 'help'), draft);
    assert.deepEqual(draft.order.filter(c=> !draft.hidden.includes(c)), ['help']);
});

test('下書き: 保存した local/pages を重ねた結果が、下書きの見た目と同じになる (いろいろな操作で)', ()=> {
    const ops = [
        [],
        [(d)=> moveTab(d, 'wbs', 1)],
        [(d)=> hideTab(d, 'er-diagram')],
        [(d)=> hideTab(d, 'er-diagram'), (d)=> moveTab(d, 'wbs', 1)],
        [(d)=> selectTab(d, 'wbs')],
        [(d)=> selectTab(d, 'wbs'), (d)=> moveTab(d, 'wbs', -1)],
        [(d)=> hideTab(d, 'wbs'), (d)=> showTab(d, 'wbs')],
        [(d)=> moveTab(d, 'er-diagram', 1), (d)=> moveTab(d, 'er-diagram', 1)],
    ];

    for (const [i, list] of ops.entries()) {
        const v = view('PAGE_DATA');
        const draft = list.reduce((d, f)=> f(d), startDraft('PAGE_DATA', v));
        const page = draftToLocalPage(v.base, draft);

        assert.deepEqual(checkLocalPage('PAGE_DATA', page, v.base), [], `case ${i}`);

        const after = view('PAGE_DATA', page ? { PAGE_DATA: page } : undefined).effective;

        assert.deepEqual(codes(after.tabs), draft.order.filter(c=> !draft.hidden.includes(c)), `case ${i} の並び`);
        assert.equal(after.tabs.selected, draft.selected, `case ${i} の初めのタブ`);

        // 続けて、保存したものから下書きを始めても、同じ
        const again = startDraft('PAGE_DATA', view('PAGE_DATA', page ? { PAGE_DATA: page } : undefined));

        assert.deepEqual(draftToLocalPage(v.base, again), page, `case ${i} の読み直し`);
    }
});

test('下書き: 初めのタブを隠しただけのときは、selected を書かない。(重ねる側が、出ている先頭にするため)', ()=> {
    const v = view('PAGE_BATCHS');
    const draft = hideTab(startDraft('PAGE_BATCHS', v), 'wbs');

    assert.deepEqual(draftToLocalPage(v.base, draft), { tabs: { list: [{ code: 'wbs', hidden: true }] } });
});

test('下書き: 保存するのは、既定との差分だけ (並びを元に戻せば、order は書かない)', ()=> {
    const v = view('PAGE_ACCOUNT');
    const draft = moveTab(moveTab(startDraft('PAGE_ACCOUNT', v), 'operators', -1), 'menus', -1);

    assert.deepEqual(draft.order, ['menus', 'operators', 'pages']);
    assert.equal(draftToLocalPage(v.base, draft), null);
});

test('下書き: いま local/pages が効いているページから始めると、その表示になる。元に戻せば、消す差分になる', ()=> {
    const local = { PAGE_ACCOUNT: { tabs: { order: ['pages', 'menus'], list: [{ code: 'operators', hidden: true }] } } };
    const v = view('PAGE_ACCOUNT', local);
    const draft = startDraft('PAGE_ACCOUNT', v);

    assert.deepEqual(draft, { page_id: 'PAGE_ACCOUNT', order: ['pages', 'menus', 'operators'], hidden: ['operators'], selected: 'menus' });
    assert.equal(draftChanged(v.base, v.effective, draft), false);
    assert.deepEqual(draftToLocalPage(v.base, draft), local.PAGE_ACCOUNT);
});

// ---- 保存前の確かめ・PATCH の本文 ----

test('checkLocalPage: 合わないものは、エラーにする (スキーマと同じ決まり)', ()=> {
    const base = view('PAGE_ACCOUNT').base;

    assert.deepEqual(checkLocalPage('PAGE_ACCOUNT', null, base), []);
    assert.deepEqual(checkLocalPage('PAGE_ACCOUNT', { tabs: { order: ['pages', 'menus'], selected: 'menus', list: [{ code: 'operators', hidden: true }] } }, base), []);

    const bad = {
        '知らない項目 (path)': { path: '/x' },
        'tabs の書き間違い': { tabs: { lists: [] } },
        'order が配列でない': { tabs: { order: 'menus' } },
        'order の code の書き方': { tabs: { order: ['Menus'] } },
        'order の code が重なる': { tabs: { order: ['menus', 'menus'] } },
        'list の code が重なる': { tabs: { list: [{ code: 'menus', hidden: true }, { code: 'menus', hidden: true }] } },
        'hidden が true でない': { tabs: { list: [{ code: 'menus', hidden: false }] } },
        'label は書けない': { tabs: { list: [{ code: 'menus', label: 'X' }] } },
        'selected が空': { tabs: { selected: '' } },
        '無いタブを指す (order)': { tabs: { order: ['nothing'] } },
        '無いタブを指す (selected)': { tabs: { selected: 'nothing' } },
        'Pages タブを隠す': { tabs: { list: [{ code: 'pages', hidden: true }] } },
        'すべて隠す': { tabs: { list: ['menus', 'operators', 'pages'].map(code=> ({ code, hidden: true })) } },
        '隠したタブを初めに開く': { tabs: { selected: 'menus', list: [{ code: 'menus', hidden: true }] } },
        'ページがオブジェクトでない': 'x',
    };

    for (const [name, page] of Object.entries(bad))
        assert.ok(checkLocalPage('PAGE_ACCOUNT', page, base).length > 0, `${name} が通ってしまった`);

    assert.ok(checkLocalPage('page_x', { tabs: {} }, null).length > 0, 'ページの id');
});

test('localPagePatch: ページを消す・差分で書く。書いてあって、無くなった項目は null で消す', ()=> {
    assert.deepEqual(localPagePatch('PAGE_X', null), { PAGE_X: null });
    assert.deepEqual(localPagePatch('PAGE_X', null, { tabs: { order: ['a'] } }), { PAGE_X: null });

    assert.deepEqual(localPagePatch('PAGE_X', { tabs: { order: ['b', 'a'] } }),
                     { PAGE_X: { tabs: { selected: null, order: ['b', 'a'], list: null } } });

    // いま、selected と path (手で書いたもの) がある。(JSON Merge Patch は、書かなかった項目を残すので、null で消す)
    assert.deepEqual(localPagePatch('PAGE_X', { tabs: { list: [{ code: 'a', hidden: true }] } }, { path: '/x', tabs: { selected: 'b', order: ['b'], extra: 1 } }),
                     { PAGE_X: { path: null, tabs: { selected: null, order: null, extra: null, list: [{ code: 'a', hidden: true }] } } });
});

test('localPagePatch: JSON Merge Patch で重ねると、保存したいページの形になる', ()=> {
    // ihub.srv の mergePatch (RFC 7396) と同じ。(ここでは、同じ決まりを、写して確かめる)
    const isObject = (v)=> v!==null && typeof v==='object' && !Array.isArray(v);
    const mergePatch = (target, patch)=> {
        if (!isObject(patch))
            return patch;

        const out = isObject(target) ? { ...target } : {};

        for (const [key, value] of Object.entries(patch))
            if (value===null)
                delete out[key];
            else
                out[key] = mergePatch(out[key], value);

        return out;
    };

    const raw = { PAGE_X: { path: '/x', tabs: { selected: 'b', order: ['b', 'a'], list: [{ code: 'a', hidden: true }] } }, PAGE_Y: { tabs: { selected: 'z' } } };
    const page = { tabs: { order: ['a', 'b'] } };

    assert.deepEqual(mergePatch(raw, localPagePatch('PAGE_X', page, raw.PAGE_X)), { PAGE_X: { tabs: { order: ['a', 'b'] } }, PAGE_Y: raw.PAGE_Y });
    assert.deepEqual(mergePatch(raw, localPagePatch('PAGE_X', null)), { PAGE_Y: raw.PAGE_Y });
    assert.deepEqual(mergePatch({}, localPagePatch('PAGE_X', page, undefined)), { PAGE_X: { tabs: { order: ['a', 'b'] } } });
    assert.deepEqual(mergePatch({ PAGE_X: 'garbage' }, localPagePatch('PAGE_X', page, 'garbage')), { PAGE_X: { tabs: { order: ['a', 'b'] } } });
});

test('saveErrorMessage: 412 は読み込み直し・404 は ihub.srv を上げる・400 は ihub.srv の文を添える', ()=> {
    assert.ok(saveErrorMessage({ status: 412, data: { message: 'x' } }).includes('読み込み直してください'));
    assert.ok(saveErrorMessage({ status: 404 }).includes('ihub.srv を上げてください'));

    const bad = saveErrorMessage({ status: 400, data: { message: 'データがフォーマットやルールに合っていません。', errors: ['local/pages/PAGE_X: 合わない'] } });

    assert.ok(bad.includes('フォーマットやルール') && bad.includes('local/pages/PAGE_X'));
    assert.ok(saveErrorMessage({ status: 'FETCH_ERROR' }).includes('API サーバーが起動しているか'));
    assert.ok(saveErrorMessage(undefined).includes('保存できませんでした'));
});

test('checkLocalPages: ファイル全体がオブジェクトでないときは、warn を 1 行出す。無い・{} のときは出さない', ()=> {
    for (const ok of [undefined, null, {}, { PAGE_X: {} }, { PAGE_X: 'x' }]) {
        const { log, warn } = collect();

        assert.equal(checkLocalPages(ok, warn), true, JSON.stringify(ok));
        assert.deepEqual(log, []);
    }

    for (const bad of ['garbage', '', [], [{ PAGE_X: {} }], 12, 0, true]) {
        const { log, warn } = collect();

        assert.equal(checkLocalPages(bad, warn), false, JSON.stringify(bad));
        assert.equal(log.length, 1);
        assert.ok(log[0].startsWith('local/pages:') && log[0].includes('ファイル全体'));
    }
});

test('pageTabs: ファイル全体が合わない形の local/pages は、いままでどおり無いのと同じ結果 (warn は、checkLocalPages が 1 行出す)', ()=> {
    for (const bad of ['garbage', [], 12])
        assert.deepEqual(pageTabs('PAGE_ACCOUNT', { defs: PAGE_DEFS, local_pages: bad, warn: ()=> {} }), pageTabs('PAGE_ACCOUNT', { defs: PAGE_DEFS, warn: ()=> {} }));
});
