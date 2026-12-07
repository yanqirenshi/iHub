// definitions/tabs.js (mergeTabs) のテスト。(#301。node --test で動かす)
// tabs.js は、ほかのファイルを読み込まない、ただの関数なので、src をそのまま読む。
// docs/src/content/customize.md の「タブの変え方」の例が、この結果になること。
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { mergeTabs, panelKey, resolvePanel } from '../src/definitions/tabs.js';

const BATCHS = {
    selected: 'wbs',
    list: [
        { code: 'wbs',  label: 'WBS' },
        { code: 'help', label: 'Help' },
    ],
};

const codes = (tabs)=> tabs.list.map(t=> t.code);

test('mergeTabs: 上書きが無いときは、既定のタブをそのまま返す', ()=> {
    assert.equal(mergeTabs(BATCHS, undefined), BATCHS);
    assert.equal(mergeTabs(BATCHS, null), BATCHS);
});

test('mergeTabs: 既定が無いときは、空のタブにする', ()=> {
    assert.deepEqual(mergeTabs(undefined, undefined), { selected: null, list: [] });
    assert.deepEqual(mergeTabs(undefined, { list: [{ code: 'a', label: 'A' }] }),
                     { selected: 'a', list: [{ code: 'a', label: 'A' }] });
});

test('mergeTabs: 新しい code のタブは、末尾に足す', ()=> {
    const tabs = mergeTabs(BATCHS, { list: [{ code: 'dfd', label: 'DFD' }] });

    assert.deepEqual(codes(tabs), ['wbs', 'help', 'dfd']);
    assert.equal(tabs.selected, 'wbs');
});

test('mergeTabs: 同じ code のタブは、その位置で差し替える (名前を変える)', ()=> {
    const tabs = mergeTabs(BATCHS, { list: [{ code: 'wbs', label: '作業' }] });

    assert.deepEqual(tabs.list, [{ code: 'wbs', label: '作業' }, { code: 'help', label: 'Help' }]);
});

test('mergeTabs: hidden のタブは、そのタブを消す。無い code の hidden は何もしない', ()=> {
    assert.deepEqual(codes(mergeTabs(BATCHS, { list: [{ code: 'help', hidden: true }] })), ['wbs']);
    assert.deepEqual(codes(mergeTabs(BATCHS, { list: [{ code: 'nothing', hidden: true }] })), ['wbs', 'help']);
});

test('mergeTabs: selected で、初めに開くタブを変える', ()=> {
    assert.equal(mergeTabs(BATCHS, { selected: 'help' }).selected, 'help');
});

test('mergeTabs: 初めに開くタブが無いときは、先頭のタブにする', ()=> {
    // 消したとき
    assert.equal(mergeTabs(BATCHS, { list: [{ code: 'wbs', hidden: true }] }).selected, 'help');
    // 無い code を指したとき
    assert.equal(mergeTabs(BATCHS, { selected: 'nothing' }).selected, 'wbs');
    // 全部消したとき
    assert.equal(mergeTabs(BATCHS, { list: [{ code: 'wbs', hidden: true }, { code: 'help', hidden: true }] }).selected, null);
});

test('mergeTabs: customize.md の例 (足す・名前を変える・消す・初めのタブ) の結果', ()=> {
    const tabs = mergeTabs(BATCHS, {
        selected: 'dfd',
        list: [
            { code: 'dfd', label: 'DFD' },
            { code: 'wbs', label: '作業' },
            { code: 'help', hidden: true },
        ],
    });

    assert.deepEqual(tabs, {
        selected: 'dfd',
        list: [{ code: 'wbs', label: '作業' }, { code: 'dfd', label: 'DFD' }],
    });
});

test('mergeTabs: 足したタブの code が、あとから既定に増えても、既定の位置で差し替わる', ()=> {
    const added = [{ code: 'entities', label: '実体' }];
    const old_def = { selected: 'tm', list: [{ code: 'tm', label: 'TM' }, { code: 'wbs', label: 'WBS' }] };
    const new_def = { selected: 'tm', list: [{ code: 'tm', label: 'TM' }, { code: 'entities', label: 'Entities' }, { code: 'wbs', label: 'WBS' }] };

    assert.deepEqual(codes(mergeTabs(old_def, { list: added })), ['tm', 'wbs', 'entities']);
    assert.deepEqual(mergeTabs(new_def, { list: added }).list.map(t=> t.label), ['TM', '実体', 'WBS']);
});

test('mergeTabs: 既定のタブの値は、書き換えない', ()=> {
    const before = JSON.stringify(BATCHS);

    mergeTabs(BATCHS, { selected: 'help', list: [{ code: 'wbs', label: '作業' }, { code: 'help', hidden: true }] });

    assert.equal(JSON.stringify(BATCHS), before);
});

test('mergeTabs: タブの定義のほかの項目 (def の selected 以外) は、そのまま引き継ぐ', ()=> {
    const tabs = mergeTabs({ ...BATCHS, extra: 1 }, { list: [] });

    assert.equal(tabs.extra, 1);
});

// ---- #300 (本体): 重ねる・resolvePanel ----

test('mergeTabs: 同じ code のタブは重ねる。名前を変えても、panel・props は残る', ()=> {
    const def = { selected: 'wbs', list: [{ code: 'wbs', label: 'WBS', panel: 'Wbs', props: { start_id: '1' } }, { code: 'help', label: 'Help', panel: 'HelpEmpty' }] };
    const tabs = mergeTabs(def, { list: [{ code: 'wbs', label: '作業' }] });

    assert.deepEqual(tabs.list[0], { code: 'wbs', label: '作業', panel: 'Wbs', props: { start_id: '1' } });
    assert.deepEqual(tabs.list[1], { code: 'help', label: 'Help', panel: 'HelpEmpty' });
});

test('mergeTabs: 重ねるとき、アプリが書いた panel・props は、既定を上書きする (props は、まるごと差し替え)', ()=> {
    const def = { selected: 'wbs', list: [{ code: 'wbs', label: 'WBS', panel: 'Wbs', props: { start_id: '1', other: true } }] };
    const tabs = mergeTabs(def, { list: [{ code: 'wbs', panel: 'Mine', props: { start_id: '1007' } }] });

    assert.deepEqual(tabs.list, [{ code: 'wbs', label: 'WBS', panel: 'Mine', props: { start_id: '1007' } }]);
});

test('mergeTabs: 重ねても、既定のタブの値 (panel・props を含む) は、書き換えない', ()=> {
    const def = { selected: 'wbs', list: [{ code: 'wbs', label: 'WBS', panel: 'Wbs', props: { start_id: '1' } }] };
    const before = JSON.stringify(def);

    mergeTabs(def, { list: [{ code: 'wbs', label: '作業', props: { start_id: '9' } }] });

    assert.equal(JSON.stringify(def), before);
});

const Mine = ()=> null;
const Props = ()=> null;
const Reg = ()=> null;
const REGISTRY = { Wbs: Reg };

test('resolvePanel: 設定の panels → 部品の props の panels → 登録表の順に引く', ()=> {
    const tab = { code: 'wbs', label: 'WBS', panel: 'Wbs' };

    assert.deepEqual(resolvePanel(tab, { config_panels: { wbs: Mine }, props_panels: { wbs: Props }, registry: REGISTRY }), { Panel: Mine, missing: null });
    assert.deepEqual(resolvePanel(tab, { config_panels: {}, props_panels: { wbs: Props }, registry: REGISTRY }), { Panel: Props, missing: null });
    assert.deepEqual(resolvePanel(tab, { config_panels: undefined, props_panels: undefined, registry: REGISTRY }), { Panel: Reg, missing: null });
});

test('resolvePanel: tab.panel の名前が登録表に無いときは、missing に名前を返す', ()=> {
    assert.deepEqual(resolvePanel({ code: 'x', panel: 'Nothing' }, { registry: REGISTRY }), { Panel: null, missing: 'Nothing' });
});

test('resolvePanel: tab.panel が無く、設定にも props にも無いときは、何も出さない (これまでどおり)', ()=> {
    assert.deepEqual(resolvePanel({ code: 'x', label: 'X' }, { registry: REGISTRY, props_panels: {} }), { Panel: null, missing: null });
});

test('resolvePanel: tab.panel が無くても、設定や props の部品があれば、それを使う (アプリのページ・足したタブ)', ()=> {
    assert.deepEqual(resolvePanel({ code: 'notes', label: 'メモ' }, { props_panels: { notes: Props } }), { Panel: Props, missing: null });
});

test('resolvePanel: 設定の部品は、tab.panel が登録表に無くても、効く (書き間違いを部品で直せる)', ()=> {
    assert.deepEqual(resolvePanel({ code: 'x', panel: 'Nothing' }, { config_panels: { x: Mine }, registry: REGISTRY }), { Panel: Mine, missing: null });
});

test('resolvePanel: タブが無いとき (選んだタブが一覧に無い) は、何も出さない', ()=> {
    assert.deepEqual(resolvePanel(undefined, { registry: REGISTRY }), { Panel: null, missing: null });
});

// ---- #308: 同じパネルを、別の props で出す 2 つのタブ ----

test('panelKey: 同じパネルを別の props で出す 2 つのタブは、別の key になる (切り替えで、表が残らない)', ()=> {
    const a = { code: 'dfd', label: 'DFD', panel: 'Wbs', props: { start_id: '1007' } };
    const b = { code: 'wbs1', label: 'WBS 1', panel: 'Wbs', props: { start_id: '1' } };

    assert.notEqual(panelKey(a), panelKey(b));
    assert.equal(panelKey(a), 'dfd');
});

test('panelKey: タブが無いときは null', ()=> {
    assert.equal(panelKey(undefined), null);
});

test('TabbedPage: <Panel> に、panelKey の key を付けている (外すと、#308 が再発する)', async ()=> {
    const { readFileSync } = await import('node:fs');
    const source = readFileSync(new URL('../src/components/assemblies/TabbedPage.js', import.meta.url), 'utf8');

    assert.match(source, /<Panel key=\{panelKey\(tab\)\}/);
});

// ---- #310: data/ の ui/pages を重ねる (pageTabs・normalizePage)・registry.panels の確かめ (checkRegistryPanels) ----

import { PAGE_DEFS, PANEL_NAMES, PAGE_COMPONENT_NAMES } from '../src/definitions/pages.js';
import { checkRegistryPanels, checkRegistryPages, normalizePage, pageTabs } from '../src/definitions/tabs.js';

// 警告を集める。
const collect = ()=> { const list = []; const warn = (m)=> list.push(m); warn.list = list; return warn; };

test('pageTabs: ui/pages が undefined・null・{}・配列のとき、既定のまま (全ページのタブが、PAGE_DEFS と同じ)', ()=> {
    for (const data_pages of [undefined, null, {}, [], 'x', 3])
        for (const id of Object.keys(PAGE_DEFS).filter(id=> PAGE_DEFS[id].frame==='tabs'))
            assert.deepEqual(pageTabs(id, { defs: PAGE_DEFS, config_tabs: {}, data_pages }), PAGE_DEFS[id].tabs, `${id} / ${JSON.stringify(data_pages)}`);
});

test('pageTabs: config の tabs だけのとき、これまでの mergeTabs と同じ', ()=> {
    const config_tabs = { PAGE_BATCHS: { selected: 'dfd', list: [{ code: 'dfd', label: 'DFD' }, { code: 'help', hidden: true }] } };

    assert.deepEqual(pageTabs('PAGE_BATCHS', { defs: PAGE_DEFS, config_tabs }), mergeTabs(PAGE_DEFS.PAGE_BATCHS.tabs, config_tabs.PAGE_BATCHS));
});

test('pageTabs: 重ねる順は、既定 → config → data/ (data/ がいちばん強い)', ()=> {
    const config_tabs = { PAGE_BATCHS: { selected: 'dfd', list: [{ code: 'dfd', label: 'DFD(config)', panel: 'Wbs' }, { code: 'wbs', label: '作業(config)' }] } };
    const data_pages = { PAGE_BATCHS: { tabs: { selected: 'wbs', list: [{ code: 'dfd', label: 'DFD(data)' }, { code: 'help', hidden: true }] } } };

    const tabs = pageTabs('PAGE_BATCHS', { defs: PAGE_DEFS, config_tabs, data_pages });

    assert.equal(tabs.selected, 'wbs');
    assert.deepEqual(tabs.list, [
        { code: 'wbs', label: '作業(config)', panel: 'Wbs' },
        { code: 'dfd', label: 'DFD(data)', panel: 'Wbs' },
    ]);
});

test('pageTabs: data/ で、名前を変える・panel と props を変える・足す・消す。書かなかった panel・props は残る', ()=> {
    const data_pages = {
        PAGE_DESIGN: { tabs: { list: [
            { code: 'wbs', label: '作業' },
            { code: 'ui-parts', panel: 'DesignPanels' },
            { code: 'notes', label: 'メモ', panel: 'AppNotes', props: { a: 1 } },
            { code: 'help', hidden: true },
        ] } },
    };

    const tabs = pageTabs('PAGE_DESIGN', { defs: PAGE_DEFS, config_tabs: {}, data_pages });
    const by = Object.fromEntries(tabs.list.map(t=> [t.code, t]));

    assert.deepEqual(by.wbs, { code: 'wbs', label: '作業', panel: 'Wbs', props: { start_id: '1' } });
    assert.deepEqual(by['ui-parts'], { code: 'ui-parts', label: '部品', panel: 'DesignPanels' });
    assert.deepEqual(by.notes, { code: 'notes', label: 'メモ', panel: 'AppNotes', props: { a: 1 } });
    assert.equal('help' in by, false);
    assert.equal(tabs.list.at(-1).code, 'notes');
    assert.equal(tabs.selected, 'ui-parts');
});

test('pageTabs: PAGE_DEFS に無い id は、新しいページとして足せる', ()=> {
    const data_pages = { PAGE_MY: { frame: 'tabs', tabs: { selected: 'b', list: [{ code: 'a', label: 'A', panel: 'Wbs' }, { code: 'b', label: 'B', panel: 'HelpEmpty' }] } } };

    assert.deepEqual(pageTabs('PAGE_MY', { defs: PAGE_DEFS, data_pages }),
                     { selected: 'b', list: [{ code: 'a', label: 'A', panel: 'Wbs' }, { code: 'b', label: 'B', panel: 'HelpEmpty' }] });
    assert.deepEqual(pageTabs('PAGE_NONE', { defs: PAGE_DEFS }), { selected: null, list: [] });
});

test('pageTabs: 既定のタブを全部消して、足したタブだけにできる。初めのタブは先頭になる', ()=> {
    const data_pages = { PAGE_BATCHS: { tabs: { list: [{ code: 'wbs', hidden: true }, { code: 'help', hidden: true }, { code: 'dfd', label: 'DFD', panel: 'Wbs' }] } } };

    assert.deepEqual(pageTabs('PAGE_BATCHS', { defs: PAGE_DEFS, data_pages }), { selected: 'dfd', list: [{ code: 'dfd', label: 'DFD', panel: 'Wbs' }] });
});

test('pageTabs: 既定の値 (PAGE_DEFS・config) は、書き換えない', ()=> {
    const before = JSON.stringify(PAGE_DEFS);
    const config_tabs = { PAGE_API: { list: [{ code: 'wbs', label: 'x' }] } };
    const config_before = JSON.stringify(config_tabs);
    const data_pages = { PAGE_API: { tabs: { list: [{ code: 'wbs', props: { start_id: '9' } }] } } };
    const data_before = JSON.stringify(data_pages);

    pageTabs('PAGE_API', { defs: PAGE_DEFS, config_tabs, data_pages });

    assert.equal(JSON.stringify(PAGE_DEFS), before);
    assert.equal(JSON.stringify(config_tabs), config_before);
    assert.equal(JSON.stringify(data_pages), data_before);
});

test('pageTabs: 形の崩れたデータは捨てて警告し、残りで描く', ()=> {
    const warn = collect();
    const data_pages = {
        PAGE_API: { tabs: { selected: 5, list: [
            { code: 'wbs', label: 7, props: 'x', hidden: false },
            { label: 'code が無い' },
            'タブでない',
            { code: 'dfd', label: 'DFD', panel: 'AppDfd' },
        ] } },
    };

    const tabs = pageTabs('PAGE_API', { defs: PAGE_DEFS, data_pages, warn });

    assert.equal(tabs.selected, 'wbs');
    assert.deepEqual(tabs.list.map(t=> t.code), ['wbs', 'help', 'dfd']);
    assert.deepEqual(tabs.list[0], PAGE_DEFS.PAGE_API.tabs.list[0]);
    assert.ok(warn.list.length >= 6, warn.list.join('\n'));
    assert.ok(warn.list.every(m=> m.startsWith('ui/pages PAGE_API:')));
});

test('normalizePage: 正しいページは、そのまま (警告なし)', ()=> {
    const warn = collect();
    const page = { frame: 'tabs', tabs: { selected: 'a', list: [{ code: 'a', label: 'A', panel: 'Wbs', props: { start_id: '1' } }, { code: 'b-2', hidden: true }] } };

    assert.deepEqual(normalizePage(page, 'PAGE_X', warn), page);
    assert.deepEqual(warn.list, []);
});

test('normalizePage: 知らない項目 (書き間違い) は、捨てて警告する。(ページ・tabs・タブの 3 か所)', ()=> {
    const warn = collect();
    const page = {
        url: '/x',
        tabs: { selecetd: 'a', list: [{ code: 'a', lable: 'A', label: 'ok', extra: 1 }] },
    };

    assert.deepEqual(normalizePage(page, 'PAGE_X', warn), { tabs: { list: [{ code: 'a', label: 'ok' }] } });
    assert.equal(warn.list.length, 4, warn.list.join(' / '));
    assert.ok(warn.list.some(m=> m.includes('url')));
    assert.ok(warn.list.some(m=> m.includes('selecetd')));
    assert.ok(warn.list.some(m=> m.includes('lable')));
    assert.ok(warn.list.some(m=> m.includes('extra')));
});

test('normalizePage: タブの code がスキーマの書き方 (小文字・数字・-) に合わないときは、そのタブを捨てて警告する', ()=> {
    const bad = ['WBSX', 'Wbs', '-a', 'a_b', 'a b', '', 'あ'];

    for (const code of bad) {
        const warn = collect();

        assert.deepEqual(normalizePage({ tabs: { list: [{ code }] } }, 'PAGE_X', warn), { tabs: { list: [] } }, JSON.stringify(code));
        assert.equal(warn.list.length, 1, JSON.stringify(code));
    }

    for (const code of ['a', '0', 'a-b', 'er-diagram', 'a1-2-c']) {
        const warn = collect();

        assert.deepEqual(normalizePage({ tabs: { list: [{ code }] } }, 'PAGE_X', warn), { tabs: { list: [{ code }] } }, code);
        assert.deepEqual(warn.list, []);
    }
});

test('normalizePage: panel がスキーマの書き方 (大文字で始まる英数字) に合わないときは、panel だけを捨てて警告する', ()=> {
    for (const panel of ['appDfd', 'App-Dfd', 'App_Dfd', '', 3]) {
        const warn = collect();

        assert.deepEqual(normalizePage({ tabs: { list: [{ code: 'a', label: 'A', panel }] } }, 'PAGE_X', warn), { tabs: { list: [{ code: 'a', label: 'A' }] } }, JSON.stringify(panel));
        assert.equal(warn.list.length, 1, JSON.stringify(panel));
    }
});

test('normalizePage: ページの id がスキーマの書き方 (PAGE_ で始まる大文字・数字・_) に合わないときは、ページごと捨てて警告する', ()=> {
    for (const id of ['MY_PAGE', 'PAGE_my', 'PAGE_', 'page_x', 'PAGE-X']) {
        const warn = collect();

        assert.equal(normalizePage({ tabs: { list: [{ code: 'a' }] } }, id, warn), null, id);
        assert.equal(warn.list.length, 1, id);
    }

    assert.notEqual(normalizePage({}, 'PAGE_X_1', collect()), null);
});

test('pageTabs: 確かめるのは data/ の定義だけ。config の tabs と PAGE_DEFS の、大文字の code・小文字の panel は、これまでどおり通す', ()=> {
    const warn = collect();
    const defs = { PAGE_X: { tabs: { selected: 'WBSX', list: [{ code: 'WBSX', label: 'X', panel: 'appPanel' }] } } };
    const config_tabs = { PAGE_X: { list: [{ code: 'Other_1', label: 'O' }] } };

    const tabs = pageTabs('PAGE_X', { defs, config_tabs, data_pages: {}, warn });

    assert.deepEqual(tabs.list.map(t=> t.code), ['WBSX', 'Other_1']);
    assert.equal(tabs.selected, 'WBSX');
    assert.deepEqual(warn.list, []);

    // data/ に同じ code を書くと、大文字の code は捨てられる。(既定のタブは、そのまま残る)
    const merged = pageTabs('PAGE_X', { defs, config_tabs, data_pages: { PAGE_X: { tabs: { list: [{ code: 'WBSX', label: '変える' }] } } }, warn });

    assert.equal(merged.list.find(t=> t.code==='WBSX').label, 'X');
    assert.equal(warn.list.length, 1);
});

test('normalizePage: オブジェクトでないページは、捨てる (null)。frame が tabs 以外・tabs が崩れているときも、読み飛ばす', ()=> {
    for (const bad of [null, 3, 'x', []]) {
        const warn = collect();

        assert.equal(normalizePage(bad, 'PAGE_X', warn), null);
        assert.equal(warn.list.length, 1);
    }

    const warn = collect();

    assert.deepEqual(normalizePage({ frame: 'plain', tabs: [] }, 'PAGE_X', warn), {});
    assert.equal(warn.list.length, 2);

    assert.deepEqual(normalizePage({ tabs: { list: {} } }, 'PAGE_X', collect()), { tabs: {} });
    assert.deepEqual(normalizePage({ frame: 'tabs' }, 'PAGE_X', collect()), { frame: 'tabs' });
});

test('checkRegistryPanels: 無い・空のときは通る。正しい名前も通る', ()=> {
    checkRegistryPanels(PANEL_NAMES, undefined);
    checkRegistryPanels(PANEL_NAMES, null);
    checkRegistryPanels(PANEL_NAMES, {});
    checkRegistryPanels(PANEL_NAMES, { AppDfd: ()=> null, AppNotes: {} });
});

test('checkRegistryPanels: ihub.core の名前とぶつかったら、エラーで止める (全部の名前)', ()=> {
    for (const name of PANEL_NAMES)
        assert.throws(()=> checkRegistryPanels(PANEL_NAMES, { [name]: ()=> null }), new RegExp(`registry.panels の ${name} は、iHub のパネルと同じ名前`));
});

test('checkRegistryPanels: 名前の書き方が違う・部品が無い・オブジェクトでないときも、止める', ()=> {
    assert.throws(()=> checkRegistryPanels(PANEL_NAMES, { appDfd: ()=> null }), /大文字で始まる英数字/);
    assert.throws(()=> checkRegistryPanels(PANEL_NAMES, { 'App-Dfd': ()=> null }), /大文字で始まる英数字/);
    assert.throws(()=> checkRegistryPanels(PANEL_NAMES, { AppDfd: undefined }), /部品がありません/);
    assert.throws(()=> checkRegistryPanels(PANEL_NAMES, []), /オブジェクト/);
    assert.throws(()=> checkRegistryPanels(PANEL_NAMES, 'x'), /オブジェクト/);
});

// ---- #316: path・frame: component・component・registry.pages ----

test('normalizePage: path (文字列か配列)・frame: component・component を通す', ()=> {
    const warn = collect();

    assert.deepEqual(normalizePage({ path: '/x/:id', frame: 'component', component: 'Help' }, 'PAGE_X', warn), { path: '/x/:id', frame: 'component', component: 'Help' });
    assert.deepEqual(normalizePage({ path: ['/a', '/a/:b'], frame: 'tabs' }, 'PAGE_X', warn), { path: ['/a', '/a/:b'], frame: 'tabs' });
    assert.deepEqual(normalizePage({ path: '/' }, 'PAGE_X', warn), { path: '/' });
    assert.equal(warn.list.length, 0, warn.list.join(' / '));
});

test('normalizePage: 合わない path・component は、捨てて警告する (/api/ で始まる・/ で始まらない・大文字・末尾の / ・空の配列)', ()=> {
    for (const path of ['/api/x', 'x', '/X', '/x/', '/x/:Id', 3, [], ['/api/y']]) {
        const warn = collect();

        assert.deepEqual(normalizePage({ path }, 'PAGE_X', warn), {}, JSON.stringify(path));
        assert.ok(warn.list.length >= (Array.isArray(path) && path.length===0 ? 0 : 1), JSON.stringify(path));
    }

    const warn = collect();

    // 配列は、合わない要素だけ捨てる
    assert.deepEqual(normalizePage({ path: ['/ok', '/api/ng', '/ok2'] }, 'PAGE_X', warn), { path: ['/ok', '/ok2'] });
    assert.equal(warn.list.length, 1);

    for (const component of ['help', 'A-B', 3]) {
        const w = collect();

        assert.deepEqual(normalizePage({ frame: 'component', component }, 'PAGE_X', w), { frame: 'component' });
        assert.equal(w.list.length, 1);
    }
});

test('checkRegistryPages: 無い・空・正しい名前は通る。ihub.core の名前と同じ・書き方が違う・部品が無いは、エラー', ()=> {
    const NAMES = ['Help', 'Wbs'];

    checkRegistryPages(NAMES, undefined);
    checkRegistryPages(NAMES, null);
    checkRegistryPages(NAMES, {});
    checkRegistryPages(NAMES, { AppHome: ()=> null });

    assert.throws(()=> checkRegistryPages(NAMES, { Help: ()=> null }), /registry.pages の Help は、iHub のページの部品と同じ名前/);
    assert.throws(()=> checkRegistryPages(NAMES, { appHome: ()=> null }), /大文字で始まる英数字/);
    assert.throws(()=> checkRegistryPages(NAMES, { AppHome: undefined }), /部品がありません/);
    assert.throws(()=> checkRegistryPages(NAMES, []), /オブジェクト/);
});

test('checkRegistryPages: ihub.core のページの名前 (PAGE_COMPONENT_NAMES) と同じ名前は、止まる。パネルの名前とは重ねてよい (別の登録表)', ()=> {
    for (const name of PAGE_COMPONENT_NAMES)
        assert.throws(()=> checkRegistryPages(PAGE_COMPONENT_NAMES, { [name]: ()=> null }), new RegExp(`registry.pages の ${name} は`));

    // Wbs・SystemDynamics は、パネルの名前でもある
    checkRegistryPages(PAGE_COMPONENT_NAMES, { Procedures: ()=> null });
    assert.throws(()=> checkRegistryPanels(PANEL_NAMES, { Wbs: ()=> null }), /registry.panels の Wbs は/);
});

test('normalizePage: frame が component なのに tabs がある・frame が component でないのに component がある、は、その項目だけ捨てて警告する (ihub.srv の checkUiPages と同じ組み合わせ)', ()=> {
    const w1 = collect();

    assert.deepEqual(normalizePage({ path: '/x', frame: 'component', component: 'Help', tabs: { list: [{ code: 'a' }] } }, 'PAGE_X', w1),
                     { path: '/x', frame: 'component', component: 'Help' });
    assert.equal(w1.list.length, 1);
    assert.match(w1.list[0], /tabs は書けません/);

    // frame を書かずに component だけ。(既定のタブのページに、data/ で component だけを書いたとき)
    const w2 = collect();

    assert.deepEqual(normalizePage({ path: '/x', component: 'Help' }, 'PAGE_X', w2), { path: '/x' });
    assert.equal(w2.list.length, 1);
    assert.match(w2.list[0], /frame が "component" のときだけ/);

    const w3 = collect();

    assert.deepEqual(normalizePage({ frame: 'tabs', component: 'Help', tabs: { selected: 'a' } }, 'PAGE_X', w3), { frame: 'tabs', tabs: { selected: 'a' } });
    assert.equal(w3.list.length, 1);

    // frame が component で component が無いのは、ここでは捨てない (既定に component があるかもしれない)。pageRoutes が、重ねた結果で見る
    const w4 = collect();

    assert.deepEqual(normalizePage({ frame: 'component' }, 'PAGE_X', w4), { frame: 'component' });
    assert.equal(w4.list.length, 0);
});
