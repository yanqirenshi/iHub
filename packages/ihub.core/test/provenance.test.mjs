// definitions/provenance.js (pageDefinitions・panelUsage) と、重ねの出どころ (pageTabsWithSources・layerPage) のテスト。(yanqirenshi/iHub#328)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PAGE_DEFS, PANEL_NAMES, PAGE_COMPONENT_NAMES } from '../src/definitions/pages.js';
import { mergeTabs, pageTabs, pageTabsWithSources } from '../src/definitions/tabs.js';
import { layerPage, pageRoutes } from '../src/definitions/routes.js';
import { pageDefinitions, panelUsage, overrideName, UNNAMED_COMPONENT } from '../src/definitions/provenance.js';

const quiet = ()=> {};

// 重ねの場合。(config・data/ の組み合わせ。重なり・消す・足す・selected・崩れた形を含む)
const CONFIG_TABS = {
    PAGE_BATCHS: { selected: 'dfd', list: [{ code: 'dfd', label: 'DFD', panel: 'Wbs' }, { code: 'help', hidden: true }] },
    PAGE_DATA: { list: [{ code: 'wbs', label: 'Work' }] },
    PAGE_NEW_BY_CONFIG: { selected: 'a', list: [{ code: 'a', label: 'A', panel: 'Wbs' }] },
};
const DATA_PAGES = {
    PAGE_BATCHS: { tabs: { list: [{ code: 'dfd', props: { x: 1 } }, { code: 'wbs', hidden: true }, { code: 'z', label: 'Z', panel: 'HelpEmpty' }] } },
    PAGE_API: { path: '/api2', tabs: { selected: 'help', list: [{ code: 'wbs', panel: 'Classes' }] } },
    PAGE_HELP: { path: '/help2', frame: 'component', component: 'AppHelp' },
    PAGE_MY: { path: '/my', tabs: { selected: 'm', list: [{ code: 'm', label: 'M', panel: 'AppM' }] } },
    PAGE_DESIGN: { tabs: { list: [{ code: 'ui-parts', hidden: true }] } },
    BAD_ID: {},
};

const CASES = {
    'どれも無い': {},
    '設定だけ': { config_tabs: CONFIG_TABS },
    'data/ だけ': { data_pages: DATA_PAGES },
    '設定と data/': { config_tabs: CONFIG_TABS, data_pages: DATA_PAGES },
    'data/ が崩れている': { data_pages: [] },
};

test('pageTabsWithSources: tabs が pageTabs と同じ (全ページ × 重ねの場合)', ()=> {
    const ids = [...Object.keys(PAGE_DEFS), 'PAGE_NEW_BY_CONFIG', 'PAGE_MY', 'PAGE_NONE'];

    for (const [name, extra] of Object.entries(CASES))
        for (const id of ids) {
            const opts = { defs: PAGE_DEFS, ...extra, warn: quiet };

            assert.deepEqual(pageTabsWithSources(id, opts).tabs, pageTabs(id, opts), `${name} / ${id}`);
        }
});

test('mergeTabs は、出どころ付きの重ねと同じ結果 (def なし・override なし・hidden・足す)', ()=> {
    const def = PAGE_DEFS.PAGE_BATCHS.tabs;

    assert.equal(mergeTabs(def, undefined), def);
    assert.deepEqual(mergeTabs(undefined, undefined), { selected: null, list: [] });
    assert.deepEqual(mergeTabs(def, CONFIG_TABS.PAGE_BATCHS).list.map(t=> t.code), ['wbs', 'dfd']);
});

test('layerPage: { ...defs, ...config, ...data } と同じ結果 (全ページ × 重ねの場合)。pageRoutes も同じ重ねを使う', ()=> {
    const config_pages = { PAGE_API: { path: '/c-api' }, PAGE_HELP: { component: 'CHelp' } };

    for (const data_pages of [undefined, DATA_PAGES])
        for (const id of [...Object.keys(PAGE_DEFS), 'PAGE_MY']) {
            const { page } = layerPage(id, { defs: PAGE_DEFS, config_pages, data_pages, warn: quiet });
            const own = data_pages?.[id];

            // data/ の項目は、normalizePage を通る。ここでは、path・frame・component だけ (tabs は pageTabs が重ねる) を、もとの値と比べる
            for (const key of ['path', 'frame', 'component']) {
                const expected = own?.[key] ?? config_pages[id]?.[key] ?? PAGE_DEFS[id]?.[key];

                assert.deepEqual(page[key], expected, `${id}.${key}`);
            }
        }

    const routes = pageRoutes({ defs: PAGE_DEFS, config_pages, data_pages: DATA_PAGES, warn: quiet });

    assert.equal(routes.find(r=> r.path==='/api2').page_id, 'PAGE_API');
    assert.equal(routes.find(r=> r.path==='/help2').component, 'AppHelp');
});

test('pageTabsWithSources: 項目ごとの出どころ (defs・config・data)', ()=> {
    const { tabs, sources } = pageTabsWithSources('PAGE_BATCHS', { defs: PAGE_DEFS, config_tabs: CONFIG_TABS, data_pages: DATA_PAGES, warn: quiet });

    // 既定: wbs・help。設定: dfd を足し、help を消す。data/: dfd に props を重ね、wbs を消し、z を足す
    assert.deepEqual(tabs.list.map(t=> t.code), ['dfd', 'z']);
    assert.equal(sources.tabs.dfd.source, 'config');
    assert.deepEqual(sources.tabs.dfd.fields, { code: 'config', label: 'config', panel: 'config', props: 'data' });
    assert.equal(sources.tabs.z.source, 'data');
    assert.deepEqual(sources.hidden, [{ code: 'help', source: 'config' }, { code: 'wbs', source: 'data' }]);
    assert.equal(sources.selected, 'config');
});

test('pageTabsWithSources: 既定のタブの項目を、設定・data/ が重ねると、その項目だけ出どころが変わる', ()=> {
    const { sources } = pageTabsWithSources('PAGE_DATA', { defs: PAGE_DEFS, config_tabs: CONFIG_TABS, data_pages: { PAGE_DATA: { tabs: { list: [{ code: 'wbs', panel: 'Classes' }] } } }, warn: quiet });

    assert.equal(sources.tabs.wbs.source, 'defs');
    assert.deepEqual(sources.tabs.wbs.fields, { code: 'defs', label: 'config', panel: 'data' });
    assert.equal(sources.tabs['er-diagram'].fields.label, 'defs');
});

test('pageTabsWithSources: selected の出どころ。残るタブを指すなら、その段。消えたときは、消した段', ()=> {
    const opts = { defs: PAGE_DEFS, warn: quiet };

    assert.equal(pageTabsWithSources('PAGE_API', opts).sources.selected, 'defs');
    assert.equal(pageTabsWithSources('PAGE_API', { ...opts, data_pages: DATA_PAGES }).sources.selected, 'data');
    assert.equal(pageTabsWithSources('PAGE_API', { ...opts, config_tabs: { PAGE_API: { selected: 'help' } } }).sources.selected, 'config');

    const removed = pageTabsWithSources('PAGE_API', { ...opts, data_pages: { PAGE_API: { tabs: { list: [{ code: 'wbs', hidden: true }] } } } });

    assert.equal(removed.tabs.selected, 'help');
    assert.equal(removed.sources.selected, 'data');
});

test('pageDefinitions: 既定のページが全部並び、既定だけのとき、出どころは defs だけ', ()=> {
    const pages = pageDefinitions({ defs: PAGE_DEFS, panel_names: PANEL_NAMES, component_names: PAGE_COMPONENT_NAMES });

    assert.deepEqual(pages.map(p=> p.page_id), Object.keys(PAGE_DEFS));

    for (const p of pages) {
        assert.equal(p.origin, 'defs');
        assert.deepEqual(p.layers, ['defs']);
        assert.equal(p.missing_component, false);
        assert.ok(p.tabs.list.every(t=> t.source==='defs' && !t.missing_panel), p.page_id);
        assert.equal(p.tab_count, p.tabs.list.length);
        assert.deepEqual(p.tabs.hidden, []);
    }

    const scrum = pages.find(p=> p.page_id==='PAGE_SCRUM');

    assert.equal(scrum.path.length, 7);
    assert.equal(scrum.path_source, 'defs');
    assert.equal(scrum.frame, 'tabs');
    assert.equal(scrum.frame_source, 'defs');

    const help = pages.find(p=> p.page_id==='PAGE_HELP');

    assert.equal(help.frame, 'component');
    assert.equal(help.component, 'Help');
    assert.equal(help.tab_count, 0);
});

test('pageDefinitions: 重ねた結果が、画面が使う定義 (pageTabs・pageRoutes) と同じ', ()=> {
    const args = { defs: PAGE_DEFS, config_tabs: CONFIG_TABS, data_pages: DATA_PAGES, warn: quiet };
    const pages = pageDefinitions(args);
    const routes = pageRoutes(args);

    for (const p of pages) {
        const tabs = pageTabs(p.page_id, args);

        assert.deepEqual(p.tabs.list.map(t=> t.code), tabs.list.map(t=> t.code), p.page_id);
        assert.equal(p.tabs.selected, tabs.selected, p.page_id);
        assert.deepEqual(p.tabs.list.map(({ source, fields, missing_panel, override_panel, override_source, protected: is_protected, ...tab })=> tab), tabs.list, p.page_id);

        // path は、ルートになったものと同じ。(path が重なって、ルートにならなかった分を除く)
        const route_paths = routes.filter(r=> r.page_id===p.page_id).map(r=> r.path);

        assert.deepEqual(route_paths, p.path.filter(x=> route_paths.includes(x)), p.page_id);
    }
});

test('pageDefinitions: 設定・data/ で足したページと、path・frame・component の出どころ。不正な id は並べない', ()=> {
    const pages = pageDefinitions({ defs: PAGE_DEFS, config_tabs: CONFIG_TABS, data_pages: DATA_PAGES, panel_names: PANEL_NAMES, component_names: PAGE_COMPONENT_NAMES });
    const by = Object.fromEntries(pages.map(p=> [p.page_id, p]));

    assert.deepEqual(pages.map(p=> p.page_id).slice(-2), ['PAGE_MY', 'PAGE_NEW_BY_CONFIG']);
    assert.ok(!('BAD_ID' in by));
    assert.equal(by.PAGE_MY.origin, 'data');
    assert.equal(by.PAGE_NEW_BY_CONFIG.origin, 'config');
    assert.deepEqual(by.PAGE_API.layers, ['defs', 'data']);
    assert.equal(by.PAGE_API.path_source, 'data');
    assert.deepEqual(by.PAGE_API.path, ['/api2']);
    assert.equal(by.PAGE_HELP.component, 'AppHelp');
    assert.equal(by.PAGE_HELP.component_source, 'data');
    assert.equal(by.PAGE_HELP.frame_source, 'data');
    assert.equal(by.PAGE_HELP.missing_component, true);   // AppHelp は、登録表に無い
    assert.equal(by.PAGE_MY.tabs.list[0].missing_panel, true);   // AppM は、登録表に無い
    assert.equal(by.PAGE_MY.frame, 'tabs');
    assert.equal(by.PAGE_MY.frame_source, null);
    assert.deepEqual(by.PAGE_BATCHS.layers, ['defs', 'config', 'data']);
});

test('pageDefinitions: 登録表の名前を渡さないときは、印を付けない', ()=> {
    const pages = pageDefinitions({ defs: PAGE_DEFS, data_pages: DATA_PAGES });

    assert.ok(pages.every(p=> !p.missing_component && p.tabs.list.every(t=> !t.missing_panel)));
});

test('pageDefinitions: 引数が無くても、例外にしない。値は書き換えない', ()=> {
    assert.deepEqual(pageDefinitions(), []);

    const before = JSON.stringify([PAGE_DEFS, CONFIG_TABS, DATA_PAGES]);

    pageDefinitions({ defs: PAGE_DEFS, config_tabs: CONFIG_TABS, data_pages: DATA_PAGES });
    assert.equal(JSON.stringify([PAGE_DEFS, CONFIG_TABS, DATA_PAGES]), before);
});

test('panelUsage: 登録表の名前と、使っているページ・タブ。登録表に無い名前は missing', ()=> {
    const pages = pageDefinitions({ defs: PAGE_DEFS, data_pages: DATA_PAGES, panel_names: [...PANEL_NAMES, 'AppX'] });
    const rows = panelUsage({ pages, panel_names: PANEL_NAMES, app_names: ['AppX'] });
    const by = Object.fromEntries(rows.map(r=> [r.name, r]));

    assert.deepEqual(rows.map(r=> r.name), [...rows.map(r=> r.name)].sort());
    assert.equal(by.Wbs.source, 'ihub.core');
    assert.ok(by.Wbs.used_by.some(u=> u.page_id==='PAGE_DEVOPS' && u.code==='wbs'));
    assert.equal(by.AppX.source, 'app');
    assert.deepEqual(by.AppX.used_by, []);
    assert.equal(by.AppX.missing, false);
    assert.equal(by.AppM.source, null);   // data/ が使っているが、登録表に無い
    assert.equal(by.AppM.missing, true);
    assert.deepEqual(by.AppM.used_by, [{ page_id: 'PAGE_MY', code: 'm' }]);
    assert.equal(by.Classes.used_by.some(u=> u.page_id==='PAGE_API'), true);   // data/ が差し替えた
    assert.equal(panelUsage().length, 0);
});

test('mergeTabs: 上書きが無いときは、def をそのまま返す。形の崩れた def (list が無い・list に null) でも、例外にしない (公開 API の動きは変えない)', ()=> {
    const no_list = { selected: 'x' };
    const with_null = { selected: 'x', list: [null, { code: 'a' }] };

    assert.equal(mergeTabs(no_list), no_list);
    assert.equal(mergeTabs(no_list, undefined), no_list);
    assert.equal(mergeTabs(no_list, null), no_list);
    assert.equal(mergeTabs(with_null), with_null);
    assert.deepEqual(mergeTabs(undefined, undefined), { selected: null, list: [] });
    assert.deepEqual(mergeTabs(null), { selected: null, list: [] });

    // 出どころ付きの重ねも、形の崩れた def で落ちない (上書きが無いとき)
    assert.doesNotThrow(()=> pageTabsWithSources('PAGE_X', { defs: { PAGE_X: { tabs: no_list } } }));
    assert.doesNotThrow(()=> pageTabsWithSources('PAGE_X', { defs: { PAGE_X: { tabs: with_null } } }));
    assert.equal(pageTabs('PAGE_X', { defs: { PAGE_X: { tabs: no_list } } }), no_list);
});

// 設定の panels で差し替えたパネル (resolvePanel の 1 番目) は、実際に描かれるので、出す。
function AppOrgHelp () { return null; }

test('pageDefinitions: 設定の panels で差し替えたタブは、差し替えた部品の名前 (override_panel) が付く。タブに無い code は出ない', ()=> {
    const config_panels = { PAGE_ORGANIZATIONS: { help: AppOrgHelp, extra: AppOrgHelp }, PAGE_NONE: { x: AppOrgHelp } };
    const panel_registry = { AppOrgHelp };
    const pages = pageDefinitions({ defs: PAGE_DEFS, panel_names: PANEL_NAMES, component_names: PAGE_COMPONENT_NAMES, panel_registry, config_panels });
    const org = pages.find(p=> p.page_id==='PAGE_ORGANIZATIONS');

    assert.equal(org.tabs.list.find(t=> t.code==='help').override_panel, 'AppOrgHelp');   // registry.panels に登録した名前
    assert.equal(org.tabs.list.find(t=> t.code==='help').override_source, 'registry');
    assert.equal(org.tabs.list.find(t=> t.code==='help').panel, 'HelpEmpty');   // 定義の panel は、そのまま
    assert.equal(org.tabs.list.find(t=> t.code==='wbs').override_panel, null);
    assert.equal(org.tabs.list.some(t=> t.code==='extra'), false);
    assert.ok(!pages.some(p=> p.page_id==='PAGE_NONE'));
    assert.equal(pageDefinitions({ defs: PAGE_DEFS }).every(p=> p.tabs.list.every(t=> t.override_panel===null)), true);
});

test('pageDefinitions: 登録表に無い panel でも、設定の panels で差し替えていれば、missing_panel の印は付けない', ()=> {
    const config_panels = { PAGE_MY: { m: AppOrgHelp } };
    const [mine] = pageDefinitions({ defs: {}, data_pages: DATA_PAGES, panel_names: PANEL_NAMES, config_panels }).filter(p=> p.page_id==='PAGE_MY');

    assert.equal(mine.tabs.list[0].missing_panel, false);
    assert.equal(mine.tabs.list[0].override_panel, UNNAMED_COMPONENT);   // 登録表にも displayName にも無いので、名前は決まらない (Function.name は使わない)
    assert.equal(mine.tabs.list[0].override_source, 'unnamed');
});

// 本番ビルド (Terser) は、関数の名前 (Function.name) を縮める。(AppDfd → he など)。名前は、Function.name に頼らずに決める。
function mangled () { return null; }
Object.defineProperty(mangled, 'name', { value: 'he' });

test('overrideName: 登録表の同じ参照 → displayName → 決まらない、の順。Function.name は使わない', ()=> {
    const Registered = ()=> null;
    const Shown = Object.assign(()=> null, { displayName: 'Shown' });
    const registry = { AppDfd: Registered, Other: ()=> null };

    assert.deepEqual(overrideName(Registered, registry), { name: 'AppDfd', source: 'registry' });
    // 登録表にあるものは、displayName があっても、登録名が先
    assert.deepEqual(overrideName(Object.assign(Registered, { displayName: 'X' }), registry), { name: 'AppDfd', source: 'registry' });
    assert.deepEqual(overrideName(Shown, registry), { name: 'Shown', source: 'display_name' });
    assert.deepEqual(overrideName(mangled, registry), { name: UNNAMED_COMPONENT, source: 'unnamed' });
    assert.deepEqual(overrideName(()=> null, undefined), { name: UNNAMED_COMPONENT, source: 'unnamed' });
    assert.deepEqual(overrideName(Object.assign(()=> null, { displayName: '' }), registry), { name: UNNAMED_COMPONENT, source: 'unnamed' });
    // 同じ名前の別の部品 (参照が違う) は、同じものとは見ない
    assert.equal(overrideName(Object.assign(()=> null, { displayName: 'Other' }), registry).source, 'display_name');
});

test('panelUsage: 登録表の同じ参照の部品は、その登録名の行にまとまる。displayName だけ・名前が決まらないものは、source が config', ()=> {
    function AppDfd () { return null; }
    const Shown = Object.assign(()=> null, { displayName: 'ShownPanel' });
    const panel_registry = { AppDfd, Wbs: ()=> null };
    const config_panels = {
        PAGE_ORGANIZATIONS: { help: AppDfd, wbs: mangled },
        PAGE_DEVOPS: { help: AppDfd, wbs: Shown },
        PAGE_MARKETS: { wbs: mangled },
    };
    const pages = pageDefinitions({ defs: PAGE_DEFS, panel_names: PANEL_NAMES, panel_registry, config_panels });
    const rows = Object.fromEntries(panelUsage({ pages, panel_names: PANEL_NAMES, app_names: ['AppDfd'] }).map(r=> [r.name, r]));

    // 本番ビルドで名前が縮んでも ('he')、登録名の行にまとまり、'he' の行は作らない
    assert.ok(!('he' in rows));
    assert.equal(rows.AppDfd.source, 'app');
    assert.deepEqual(rows.AppDfd.used_by, [{ page_id: 'PAGE_DEVOPS', code: 'help' }, { page_id: 'PAGE_ORGANIZATIONS', code: 'help' }]);

    assert.equal(rows.ShownPanel.source, 'config');
    assert.deepEqual(rows.ShownPanel.used_by, [{ page_id: 'PAGE_DEVOPS', code: 'wbs' }]);

    // 名前が決まらない部品は 1 行にまとまるが、使っているページ・タブは全部並ぶ
    assert.equal(rows[UNNAMED_COMPONENT].source, 'config');
    assert.equal(rows[UNNAMED_COMPONENT].missing, false);
    assert.deepEqual(rows[UNNAMED_COMPONENT].used_by, [{ page_id: 'PAGE_MARKETS', code: 'wbs' }, { page_id: 'PAGE_ORGANIZATIONS', code: 'wbs' }]);
});

test('panelUsage: 設定の panels で差し替えたパネルは、差し替えた部品の名前 (source: config) で、使っているタブに出る。定義の panel の名前では、数えない', ()=> {
    const config_panels = { PAGE_ORGANIZATIONS: { help: AppOrgHelp } };
    const pages = pageDefinitions({ defs: PAGE_DEFS, panel_names: PANEL_NAMES, panel_registry: { AppOrgHelp }, config_panels });
    const rows = Object.fromEntries(panelUsage({ pages, panel_names: PANEL_NAMES, app_names: ['AppOrgHelp'] }).map(r=> [r.name, r]));

    assert.equal(rows.AppOrgHelp.source, 'app');
    assert.equal(rows.AppOrgHelp.missing, false);
    assert.deepEqual(rows.AppOrgHelp.used_by, [{ page_id: 'PAGE_ORGANIZATIONS', code: 'help' }]);
    assert.equal(rows.HelpEmpty.used_by.some(u=> u.page_id==='PAGE_ORGANIZATIONS' && u.code==='help'), false);
    assert.equal(rows.HelpEmpty.used_by.some(u=> u.page_id==='PAGE_API' && u.code==='help'), true);
});
