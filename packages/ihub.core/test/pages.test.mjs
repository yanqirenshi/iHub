// definitions/pages.js (PAGE_DEFS・PANEL_NAMES) のテスト。(yanqirenshi/iHub#300。node --test で動かす)
// pages.js は、ほかのファイルを読み込まない素のデータなので、src をそのまま読む。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { PAGE_DEFS, PANEL_NAMES } from '../src/definitions/pages.js';

// 0.14.4 までの hooks/usePageTabs.js の TAB_DEFS の写し。(ページの id → { selected, list: [[code, label], ...] })
// ページの id・タブの code・label・初めのタブは、URL の ?tab=・設定の tabs/panels の鍵なので、変わってはいけない。
const TAB_DEFS_0_14_4 = {
    PAGE_API: { selected: 'wbs', list: [['wbs', 'WBS'], ['help', 'Help']] },
    PAGE_BATCHS: { selected: 'wbs', list: [['wbs', 'WBS'], ['help', 'Help']] },
    PAGE_BPMN: { selected: 'palettes', list: [['palettes', 'Palettes'], ['styles', 'Styles'], ['methods', 'Methods'], ['overview', 'Overview']] },
    PAGE_BRIDGE: { selected: 'cockpit', list: [['cockpit', 'Cockpit'], ['overview', 'Overview'], ['schedule', 'Schedule']] },
    PAGE_BUSINESS: { selected: 'tm', list: [['systemic-design', 'Systemic Design'], ['tm', 'TM'], ['entities', 'Entities'], ['identifiers', 'Identifiers'], ['attributes', 'Attributes'], ['relationships', 'Relationships'], ['procedures', '機能一覧'], ['wbs', 'WBS'], ['help', 'Help']] },
    PAGE_CLASSES: { selected: 'class-diagram', list: [['class-diagram', 'クラス図'], ['wbs', 'WBS'], ['help', 'Help']] },
    PAGE_DATA: { selected: 'er-diagram', list: [['er-diagram', 'ER図'], ['wbs', 'WBS'], ['help', 'Help']] },
    PAGE_DDD: { selected: 'layer-architecture', list: [['ubiquitous-language', 'ユビキタス言語'], ['model-driven-design', 'モデル駆動設計'], ['hands-on-modeler', '実践的モデラー'], ['declarative-design', '宣言的な設計'], ['layer-architecture', 'レイヤーアーキテクチャ'], ['overview', 'Overview']] },
    PAGE_DESIGN: { selected: 'ui-parts', list: [['ui-panels', 'パネル'], ['ui-assemblies', '中間組立品'], ['ui-parts', '部品'], ['ui-events', 'UI イベント'], ['wbs', 'WBS'], ['help', 'Help']] },
    PAGE_DEVOPS: { selected: 'wbs', list: [['wbs', 'WBS'], ['help', 'Help']] },
    PAGE_MARKETS: { selected: 'wbs', list: [['wbs', 'WBS'], ['help', 'Help']] },
    PAGE_MESSAGES: { selected: 'wbs', list: [['model', 'Model'], ['wbs', 'WBS'], ['help', 'Help']] },
    PAGE_ORGANIZATIONS: { selected: 'wbs', list: [['wbs', 'WBS'], ['help', 'Help']] },
    PAGE_SCREENS: { selected: 'screen-transition-diagram', list: [['screen-transition-diagram', '画面遷移図'], ['wbs', 'WBS'], ['help', 'Help']] },
    PAGE_SYSTEMS: { selected: 'system-configuration-diagram', list: [['system-configuration-diagram', 'システム構成図'], ['wbs', 'WBS'], ['help', 'Help']] },
    PAGE_ACCOUNT: { selected: 'menus', list: [['menus', 'Menus'], ['operators', 'Operators'], ['pages', 'Pages']] },
    PAGE_EXTERNAL_RESOURCES: { selected: 'wbs', list: [['wbs', 'Wbs']] },
    PAGE_SCRUM: { selected: 'projects', list: [['repositories', 'Repositories'], ['projects', 'Projects'], ['account', 'Account'], ['help', 'Help']] },
};

const registry_source = readFileSync(fileURLToPath(new URL('../src/components/panels/registry.js', import.meta.url)), 'utf8');

test('PAGE_DEFS: ページの id が、これまでの TAB_DEFS と同じ', ()=> {
    assert.deepEqual(Object.keys(PAGE_DEFS).sort(), Object.keys(TAB_DEFS_0_14_4).sort());
});

test('PAGE_DEFS: タブの code・label の並びと、初めのタブが、これまでの TAB_DEFS と同じ', ()=> {
    for (const [id, old] of Object.entries(TAB_DEFS_0_14_4)) {
        const tabs = PAGE_DEFS[id].tabs;

        assert.equal(tabs.selected, old.selected, `${id} の初めのタブ`);
        assert.deepEqual(tabs.list.map(t=> [t.code, t.label]), old.list, `${id} のタブ`);
    }
});

test('PAGE_DEFS: frame は tabs だけで、初めのタブは一覧にある', ()=> {
    for (const [id, def] of Object.entries(PAGE_DEFS)) {
        assert.equal(def.frame, 'tabs', id);
        assert.ok(def.tabs.list.some(t=> t.code===def.tabs.selected), `${id} の初めのタブが、一覧に無い`);
    }
});

test('PAGE_DEFS: タブの code は、ページの中で重ならない', ()=> {
    for (const [id, def] of Object.entries(PAGE_DEFS)) {
        const codes = def.tabs.list.map(t=> t.code);

        assert.equal(new Set(codes).size, codes.length, id);
    }
});

test('PAGE_DEFS: どのタブにも panel (文字列) がある。props は、あれば、オブジェクト', ()=> {
    for (const [id, def] of Object.entries(PAGE_DEFS)) {
        for (const tab of def.tabs.list) {
            assert.equal(typeof tab.panel, 'string', `${id} / ${tab.code}`);
            assert.ok(tab.panel.length > 0, `${id} / ${tab.code}`);

            if ('props' in tab)
                assert.equal(Object.getPrototypeOf(tab.props), Object.prototype, `${id} / ${tab.code}`);
        }
    }
});

test('PAGE_DEFS: WBS のタブの start_id は、文字列の "1" (設計・画面・外部リソース)。ほかのページの WBS は props なし', ()=> {
    for (const [id, def] of Object.entries(PAGE_DEFS)) {
        const wbs = def.tabs.list.find(t=> t.code==='wbs');

        if (!wbs) continue;

        if (['PAGE_DESIGN', 'PAGE_SCREENS', 'PAGE_EXTERNAL_RESOURCES'].includes(id))
            assert.deepEqual(wbs.props, { start_id: '1' }, id);
        else
            assert.equal(wbs.props, undefined, id);
    }
});

test('PANEL_NAMES: PAGE_DEFS の panel の名前と、同じ (重なりなし・並びは名前順)', ()=> {
    const used = [...new Set(Object.values(PAGE_DEFS).flatMap(def=> def.tabs.list.map(t=> t.panel)))].sort();

    assert.deepEqual([...PANEL_NAMES], used);
});

test('パネルの登録表 (registry.js): PANEL_NAMES の名前が、全部ある', ()=> {
    const body = registry_source.slice(registry_source.indexOf('const PANEL_REGISTRY = {'), registry_source.indexOf('\n};'));

    for (const name of PANEL_NAMES)
        assert.match(body, new RegExp('\\b' + name + '\\b'), `登録表に ${name} が無い`);
});

test('パネルの登録表 (registry.js): 登録表にあって、定義が使っていない名前は、無い', ()=> {
    const body = registry_source.slice(registry_source.indexOf('const PANEL_REGISTRY = {'), registry_source.indexOf('\n};'));
    const names = [...body.matchAll(/\b[A-Z][A-Za-z]+\b/g)].map(m=> m[0]);

    assert.deepEqual([...new Set(names)].sort(), [...PANEL_NAMES].sort());
});

test('PANEL_NAMES: 公開する、ihub.core の登録表の名前の一覧と、registry.js の名前が、同じ (index.js から公開している)', ()=> {
    const index_source = readFileSync(fileURLToPath(new URL('../src/index.js', import.meta.url)), 'utf8');

    assert.match(index_source, /export \{ PANEL_NAMES \} from '\.\/definitions\/pages\.js';/);
    assert.doesNotMatch(index_source, /PANEL_REGISTRY|PAGE_DEFS/, 'PANEL_REGISTRY・PAGE_DEFS は公開しない');
});
