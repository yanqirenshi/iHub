// definitions/pages.js (PAGE_DEFS・PANEL_NAMES) のテスト。(yanqirenshi/iHub#300。node --test で動かす)
// pages.js は、ほかのファイルを読み込まない素のデータなので、src をそのまま読む。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { PAGE_DEFS, PANEL_NAMES, PAGE_COMPONENT_NAMES } from '../src/definitions/pages.js';
import { PATH_PATTERN } from '../src/definitions/tabs.js';
import { pageRoutes } from '../src/definitions/routes.js';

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

// タブのあるページ (frame: 'tabs') だけ。(frame: 'component' のページは、タブを持たない)
const TAB_PAGES = Object.fromEntries(Object.entries(PAGE_DEFS).filter(([, def])=> def.frame==='tabs'));

const registry_source = readFileSync(fileURLToPath(new URL('../src/components/panels/registry.js', import.meta.url)), 'utf8');

test('PAGE_DEFS: ページの id が、これまでの TAB_DEFS と同じ', ()=> {
    assert.deepEqual(Object.keys(TAB_PAGES).sort(), Object.keys(TAB_DEFS_0_14_4).sort());
});

test('PAGE_DEFS: タブの code・label の並びと、初めのタブが、これまでの TAB_DEFS と同じ', ()=> {
    for (const [id, old] of Object.entries(TAB_DEFS_0_14_4)) {
        const tabs = PAGE_DEFS[id].tabs;

        assert.equal(tabs.selected, old.selected, `${id} の初めのタブ`);
        assert.deepEqual(tabs.list.map(t=> [t.code, t.label]), old.list, `${id} のタブ`);
    }
});

test('PAGE_DEFS: frame は tabs か component で、tabs の初めのタブは一覧にある', ()=> {
    for (const [id, def] of Object.entries(PAGE_DEFS)) {
        assert.ok(['tabs', 'component'].includes(def.frame), id);

        if (def.frame==='component') continue;

        assert.ok(def.tabs.list.some(t=> t.code===def.tabs.selected), `${id} の初めのタブが、一覧に無い`);
    }
});

test('PAGE_DEFS: タブの code は、ページの中で重ならない', ()=> {
    for (const [id, def] of Object.entries(TAB_PAGES)) {
        const codes = def.tabs.list.map(t=> t.code);

        assert.equal(new Set(codes).size, codes.length, id);
    }
});

test('PAGE_DEFS: どのタブにも panel (文字列) がある。props は、あれば、オブジェクト', ()=> {
    for (const [id, def] of Object.entries(TAB_PAGES)) {
        for (const tab of def.tabs.list) {
            assert.equal(typeof tab.panel, 'string', `${id} / ${tab.code}`);
            assert.ok(tab.panel.length > 0, `${id} / ${tab.code}`);

            if ('props' in tab)
                assert.equal(Object.getPrototypeOf(tab.props), Object.prototype, `${id} / ${tab.code}`);
        }
    }
});

test('PAGE_DEFS: WBS のタブの start_id は、文字列の "1" (設計・画面・外部リソース)。ほかのページの WBS は props なし', ()=> {
    for (const [id, def] of Object.entries(TAB_PAGES)) {
        const wbs = def.tabs.list.find(t=> t.code==='wbs');

        if (!wbs) continue;

        if (['PAGE_DESIGN', 'PAGE_SCREENS', 'PAGE_EXTERNAL_RESOURCES'].includes(id))
            assert.deepEqual(wbs.props, { start_id: '1' }, id);
        else
            assert.equal(wbs.props, undefined, id);
    }
});

test('PANEL_NAMES: PAGE_DEFS の panel の名前と、同じ (重なりなし・並びは名前順)', ()=> {
    const used = [...new Set(Object.values(TAB_PAGES).flatMap(def=> def.tabs.list.map(t=> t.panel)))].sort();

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

    assert.match(index_source, /export \{ PANEL_NAMES, PAGE_COMPONENT_NAMES \} from '\.\/definitions\/pages\.js';/);
    assert.doesNotMatch(index_source, /PANEL_REGISTRY|PAGE_DEFS/, 'PANEL_REGISTRY・PAGE_DEFS は公開しない');
});

// ---- #316: path・frame: component・ページの登録表 ----

const page_registry_source = readFileSync(fileURLToPath(new URL('../src/components/pages/registry.js', import.meta.url)), 'utf8');

// 0.16.0 の src/Router.js の 44 本から、3-A (#316 PR 1) で変えた分 (docs の Class 図) を除いた、「path → どのページの部品か」の写し。
// (パラメータの名前 (:login など) も含めて、変えてはいけない。部品は、pages.*・docPages.* の公開名)
export const ROUTES_AFTER_3A = {
    '/': 'pages.Bridge', '/help': 'pages.Help', '/markets': 'pages.Markets', '/business': 'pages.Business', '/api': 'pages.Api',
    '/design': 'pages.Design', '/screens': 'pages.Screens', '/data': 'pages.Data', '/classes': 'pages.Classes',
    '/external-resources': 'pages.ExternalResources', '/system-environment': 'pages.SystemEnvironment', '/message': 'pages.Messages',
    '/devops': 'pages.DevOps', '/organizations': 'pages.Organizations', '/wbs': 'pages.Wbs', '/wbs/:wbs_id': 'pages.WbsNode',
    '/scrum': 'pages.Scrum',
    '/scrum/users/:login/projects': 'pages.Scrum',
    '/scrum/users/:login/projects/:number': 'pages.ScrumProject',
    '/scrum/users/:login/projects/:number/items/:id': 'pages.ScrumProjectItem',
    '/scrum/users/:login/repositories/:repository': 'pages.Scrum',
    '/scrum/users/:login/repositories/:repository/issues/:number': 'pages.Scrum',
    '/scrum/users/:login/repositories/:repository/pull/:num': 'pages.Scrum',
    '/scrum/users/:login/repositories/:repository/actions/:num': 'pages.Scrum',
    '/scrum/users/:login/repositories/:repository/discussions/:num': 'pages.Scrum',
    '/systemic-design': 'pages.SystemicDesign', '/systemic-design/:name': 'pages.SystemicDesignContents',
    '/batchs': 'pages.Batchs', '/actions': 'pages.Actions', '/system-dynamics': 'pages.SystemDynamics', '/ddd': 'pages.DDD',
    '/account': 'pages.Account', '/auth': 'pages.Auth',
    '/bpmn': 'docPages.BPMN', '/class-diagram': 'docPages.Classes', '/customer-journey-map': 'docPages.CustomerJourneyMap',
    '/er': 'docPages.ER', '/procedures': 'docPages.Procedures', '/screen-transition-diagram': 'docPages.ScreenTransitionDiagram',
    '/tm': 'docPages.TM', '/uml': 'docPages.UML', '/use-case': 'docPages.UseCase', '/user-scenario': 'docPages.UserScenario',
    '/pad': 'docPages.PAD',
};

test('PAGE_COMPONENT_NAMES: PAGE_DEFS の component の名前と、同じ (重なりなし・並びは名前順)', ()=> {
    const used = Object.values(PAGE_DEFS).filter(d=> d.frame==='component').map(d=> d.component).sort();

    assert.equal(new Set(used).size, used.length);
    assert.deepEqual([...PAGE_COMPONENT_NAMES], used);
});

test('ページの登録表 (pages/registry.js): PAGE_COMPONENT_NAMES の名前が、全部あり、定義が使っていない名前は無い', ()=> {
    const body = page_registry_source.slice(page_registry_source.indexOf('const PAGE_REGISTRY = {'), page_registry_source.indexOf('\n};'));
    const names = body.split('\n').slice(1).map(l=> l.trim().replace(/,$/, '')).filter(Boolean);

    assert.deepEqual([...names].sort(), [...PAGE_COMPONENT_NAMES].sort());
});

test('PAGE_DEFS: path は、全ページで重ならず、/api/ で始まらず、PATH_PATTERN に合う。component のページには component・tabs のページには tabs', ()=> {
    const all = Object.values(PAGE_DEFS).flatMap(d=> [d.path ?? []].flat());

    assert.equal(new Set(all).size, all.length);

    for (const p of all) {
        assert.match(p, PATH_PATTERN);
        assert.ok(!p.startsWith('/api/'), p);
    }

    for (const [id, def] of Object.entries(PAGE_DEFS)) {
        assert.ok(def.path, `${id} に path が無い`);

        if (def.frame==='component') {
            assert.equal(typeof def.component, 'string', id);
            assert.equal(def.tabs, undefined, id);
        } else {
            assert.equal(def.component, undefined, id);
        }
    }
});

test('PAGE_DEFS: 新しいページの id (#316) と、これまでの id は変わらない', ()=> {
    const ids = Object.keys(PAGE_DEFS);

    for (const id of Object.keys(TAB_DEFS_0_14_4))
        assert.ok(ids.includes(id), id);

    for (const id of ['PAGE_HELP', 'PAGE_WBS', 'PAGE_WBS_NODE', 'PAGE_SCRUM_PROJECT', 'PAGE_SCRUM_PROJECT_ITEM', 'PAGE_SYSTEMIC_DESIGN',
                      'PAGE_SYSTEMIC_DESIGN_CONTENTS', 'PAGE_ACTIONS', 'PAGE_SYSTEM_DYNAMICS', 'PAGE_AUTH', 'PAGE_DOCS_ER', 'PAGE_DOCS_CLASSES'])
        assert.ok(ids.includes(id), id);
});

test('pageRoutes: PAGE_DEFS だけから作ったルートの一覧が、3-A のあとの Router.js の 44 本と同じ', ()=> {
    const routes = pageRoutes({ defs: PAGE_DEFS, warn: ()=> assert.fail('警告が出た') });

    // tabs のページは pages.* の部品 (中身は <TabbedPage pageId>)、component のページは登録表の部品。比べるのは、path の集合と、ページの種類。
    assert.deepEqual(routes.map(r=> r.path).sort(), Object.keys(ROUTES_AFTER_3A).sort());
    assert.equal(routes.length, 44);

    const PAGES_BY_ID = {
        PAGE_BRIDGE: 'pages.Bridge', PAGE_MARKETS: 'pages.Markets', PAGE_BUSINESS: 'pages.Business', PAGE_API: 'pages.Api',
        PAGE_DESIGN: 'pages.Design', PAGE_SCREENS: 'pages.Screens', PAGE_DATA: 'pages.Data', PAGE_CLASSES: 'pages.Classes',
        PAGE_EXTERNAL_RESOURCES: 'pages.ExternalResources', PAGE_SYSTEMS: 'pages.SystemEnvironment', PAGE_MESSAGES: 'pages.Messages',
        PAGE_DEVOPS: 'pages.DevOps', PAGE_ORGANIZATIONS: 'pages.Organizations', PAGE_SCRUM: 'pages.Scrum', PAGE_BATCHS: 'pages.Batchs',
        PAGE_DDD: 'pages.DDD', PAGE_ACCOUNT: 'pages.Account', PAGE_BPMN: 'docPages.BPMN',
    };

    for (const r of routes) {
        const expected = ROUTES_AFTER_3A[r.path];

        if (r.frame==='tabs')
            assert.equal(PAGES_BY_ID[r.page_id], expected, r.path);
        else
            assert.equal(r.component.replace(/^Docs/, ''), expected.replace(/^(pages|docPages)\./, ''), r.path);
    }
});

test('pageRoutes: path が /api で始まる /api/ のものは作らない (PAGE_DEFS に無い)。/api は、そのまま', ()=> {
    const routes = pageRoutes({ defs: PAGE_DEFS });

    assert.ok(routes.some(r=> r.path==='/api'));
    assert.ok(routes.every(r=> !r.path.startsWith('/api/')));
});
