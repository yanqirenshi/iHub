// definitions/tabs.js (mergeTabs) のテスト。(#301。node --test で動かす)
// tabs.js は、ほかのファイルを読み込まない、ただの関数なので、src をそのまま読む。
// docs/src/content/customize.md の「タブの変え方」の例が、この結果になること。
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { mergeTabs } from '../src/definitions/tabs.js';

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
