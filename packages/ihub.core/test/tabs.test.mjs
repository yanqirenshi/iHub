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
