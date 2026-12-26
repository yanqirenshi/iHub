// 消したタブを、同じ段で足し直したときのテスト。(yanqirenshi/iHub#335。node --test で動かす)
// 0.15.0〜0.20.0 では、足し直したタブが「新しいタブ」になり、既定の panel・props が落ちて、パネルが出なかった。
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PAGE_DEFS } from '../src/definitions/pages.js';
import { mergeTabs, pageTabs, pageTabsWithSources, resolvePanel } from '../src/definitions/tabs.js';
import { pageDefinitions } from '../src/definitions/provenance.js';

const codes = (tabs)=> tabs.list.map(t=> t.code);
const by = (tabs)=> Object.fromEntries(tabs.list.map(t=> [t.code, t]));

// UkiyoSnow のバッチのページの書き方。(docs の「コピー版からの移行」の例も、同じ)
const UKIYO = {
    selected: 'dfd',
    list: [
        { code: 'wbs',  hidden: true },
        { code: 'help', hidden: true },
        { code: 'dfd',  label: 'DFD' },
        { code: 'wbs',  label: 'WBS' },
        { code: 'help', label: 'Help' },
    ],
};

const Dfd = ()=> null;
const HelpEmpty = ()=> null;
const Wbs = ()=> null;
const registry = { HelpEmpty, Wbs };

test('足し直し: 消して足し直したタブは、既定の panel を引き継ぎ、パネルが出る', ()=> {
    const tabs = mergeTabs(PAGE_DEFS.PAGE_BATCHS.tabs, UKIYO);
    const t = by(tabs);

    assert.deepEqual(t.help, { code: 'help', label: 'Help', panel: 'HelpEmpty' });
    assert.deepEqual(t.wbs, { code: 'wbs', label: 'WBS', panel: 'Wbs' });
    assert.deepEqual(t.dfd, { code: 'dfd', label: 'DFD' });

    // 設定の panels に dfd だけを書いたとき (docs の例)。help も wbs も、登録表の部品が出る
    const config_panels = { dfd: Dfd };
    assert.equal(resolvePanel(t.help, { config_panels, registry }).Panel, HelpEmpty);
    assert.equal(resolvePanel(t.wbs, { config_panels, registry }).Panel, Wbs);
    assert.equal(resolvePanel(t.dfd, { config_panels, registry }).Panel, Dfd);
});

test('足し直し: 並びは dfd・wbs・help (足す場所は、これまでどおり末尾)。初めのタブは dfd', ()=> {
    const tabs = mergeTabs(PAGE_DEFS.PAGE_BATCHS.tabs, UKIYO);

    assert.deepEqual(codes(tabs), ['dfd', 'wbs', 'help']);
    assert.equal(tabs.selected, 'dfd');
});

test('足し直し: 足し直したタブに書いた panel・label・props は、書いたものが勝つ', ()=> {
    const tabs = mergeTabs(PAGE_DEFS.PAGE_BATCHS.tabs, { list: [
        { code: 'help', hidden: true },
        { code: 'help', label: 'ヘルプ', panel: 'Wbs', props: { start_id: '9' } },
    ] });

    assert.deepEqual(by(tabs).help, { code: 'help', label: 'ヘルプ', panel: 'Wbs', props: { start_id: '9' } });
});

test('足し直し: 既定の props のあるタブは、props も引き継ぐ', ()=> {
    const tabs = mergeTabs(PAGE_DEFS.PAGE_DESIGN.tabs, { list: [{ code: 'wbs', hidden: true }, { code: 'wbs', label: '作業' }] });

    assert.deepEqual(by(tabs).wbs, { code: 'wbs', label: '作業', panel: 'Wbs', props: { start_id: '1' } });
    assert.equal(tabs.list.at(-1).code, 'wbs');
});

test('足し直し: 消しただけのタブは、消えたまま。sources.hidden に残る', ()=> {
    const { tabs, sources } = pageTabsWithSources('PAGE_BATCHS', { defs: PAGE_DEFS, config_tabs: { PAGE_BATCHS: { list: [
        { code: 'wbs', hidden: true },
        { code: 'help', hidden: true },
        { code: 'help', label: 'Help' },
    ] } } });

    assert.deepEqual(codes(tabs), ['help']);
    assert.deepEqual(sources.hidden, [{ code: 'wbs', source: 'config' }]);
});

test('足し直し: 既定に無い code を hidden にしてから足したときは、これまでどおり、書いた項目だけのタブ', ()=> {
    const tabs = mergeTabs(PAGE_DEFS.PAGE_BATCHS.tabs, { list: [{ code: 'dfd', hidden: true }, { code: 'dfd', label: 'DFD' }] });

    assert.deepEqual(codes(tabs), ['wbs', 'help', 'dfd']);
    assert.deepEqual(by(tabs).dfd, { code: 'dfd', label: 'DFD' });
});

test('足し直し: 段をまたいだとき (設定で消して、data/ で足す) は、引き継がない', ()=> {
    const config_tabs = { PAGE_BATCHS: { list: [{ code: 'help', hidden: true }] } };
    const data_pages = { PAGE_BATCHS: { tabs: { list: [{ code: 'help', label: 'Help(data)' }] } } };
    const { tabs, sources } = pageTabsWithSources('PAGE_BATCHS', { defs: PAGE_DEFS, config_tabs, data_pages });

    assert.deepEqual(by(tabs).help, { code: 'help', label: 'Help(data)' });
    assert.deepEqual(sources.tabs.help, { source: 'data', fields: { code: 'data', label: 'data' } });
    assert.deepEqual(sources.hidden, []);
});

test('足し直し: 出どころ。タブを足した段・引き継いだ項目は、もとの段 (defs)。設定が書いた項目は、config。hidden には出さない', ()=> {
    const { sources } = pageTabsWithSources('PAGE_BATCHS', { defs: PAGE_DEFS, config_tabs: { PAGE_BATCHS: UKIYO } });

    assert.deepEqual(sources.tabs.help, { source: 'defs', fields: { code: 'defs', label: 'config', panel: 'defs' } });
    assert.deepEqual(sources.tabs.wbs, { source: 'defs', fields: { code: 'defs', label: 'config', panel: 'defs' } });
    assert.deepEqual(sources.tabs.dfd, { source: 'config', fields: { code: 'config', label: 'config' } });
    assert.deepEqual(sources.hidden, []);
    assert.equal(sources.selected, 'config');
});

test('足し直し: Pages タブ (pageDefinitions) の行も、同じ出どころになる', ()=> {
    const pages = pageDefinitions({ defs: PAGE_DEFS, config_tabs: { PAGE_BATCHS: UKIYO }, config_panels: { PAGE_BATCHS: { dfd: Dfd } }, panel_names: ['HelpEmpty', 'Wbs'] });
    const page = pages.find(p=> p.page_id==='PAGE_BATCHS');
    const help = page.tabs.list.find(t=> t.code==='help');

    assert.deepEqual(page.tabs.list.map(t=> t.code), ['dfd', 'wbs', 'help']);
    assert.equal(help.panel, 'HelpEmpty');
    assert.equal(help.source, 'defs');
    assert.equal(help.fields.panel, 'defs');
    assert.equal(help.missing_panel, false);
    assert.deepEqual(page.tabs.hidden, []);
});

test('足し直し: 消して、足し直して、また消して、足し直すと、最後に足したときの項目に重なる', ()=> {
    const tabs = mergeTabs(PAGE_DEFS.PAGE_BATCHS.tabs, { list: [
        { code: 'help', hidden: true },
        { code: 'help', label: 'A' },
        { code: 'help', hidden: true },
        { code: 'help', props: { x: 1 } },
    ] });

    assert.deepEqual(by(tabs).help, { code: 'help', label: 'A', panel: 'HelpEmpty', props: { x: 1 } });
});

test('足し直し: pageTabs も同じに直る', ()=> {
    assert.deepEqual(pageTabs('PAGE_BATCHS', { defs: PAGE_DEFS, config_tabs: { PAGE_BATCHS: UKIYO } }), mergeTabs(PAGE_DEFS.PAGE_BATCHS.tabs, UKIYO));
});

test('足し直し: 既定の値 (PAGE_DEFS・設定) は、書き換えない', ()=> {
    const before = JSON.stringify(PAGE_DEFS);
    const config_before = JSON.stringify(UKIYO);

    mergeTabs(PAGE_DEFS.PAGE_BATCHS.tabs, UKIYO);
    pageTabsWithSources('PAGE_BATCHS', { defs: PAGE_DEFS, config_tabs: { PAGE_BATCHS: UKIYO } });

    assert.equal(JSON.stringify(PAGE_DEFS), before);
    assert.equal(JSON.stringify(UKIYO), config_before);
});
