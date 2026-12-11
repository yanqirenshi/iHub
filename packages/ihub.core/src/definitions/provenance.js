// ページの定義の「どこから来たか」(出どころ) を返す、素の関数。(import するのは routes.js・tabs.js だけ。node --test で、そのまま検査できる)
// Pages タブ (components/panels/account/Pages.js) が使う。(yanqirenshi/iHub#328)
//
// 重ね方は、ルート (pageRoutes) とタブ (pageTabs) が使うものと同じ関数 (layerPage・pageTabsWithSources) で、ここでは書かない。
// そのため、ここで返すページの定義は、画面が実際に使う定義と、ずれない。(test/provenance.test.mjs で確かめている)
import { layerPage } from './routes.js';
import { pageTabsWithSources, isProtectedTab } from './tabs.js';

const PAGE_ID_PATTERN = /^PAGE_[A-Z0-9_]+$/;

// 段 (出どころ) の名前: 'defs' (ihub.core のページの定義 PAGE_DEFS)・'config' (アプリの設定の tabs)・'data' (data/ui/pages)・'local' (local/pages。自分だけのタブの表示と並び。タブにだけ重なる)

// ページの一覧。(ページの id ごとに、重ねた結果と、項目ごとの出どころ)
//   defs         … ページの定義 (PAGE_DEFS)
//   config_tabs  … 設定の tabs ({ ページの id: { selected, list } })
//   config_pages … 設定のページの定義 ({ ページの id: { path, frame, component } })。いまの config には、置き場が無い
//   data_pages   … data/ui/pages.json の中身
//   local_pages  … data/local/pages.json の中身 (自分だけのタブの表示と並び)。path・frame・component には重ならない。local/pages にしか無いページ id は、ページとして数えない
//   panel_names  … 登録表にあるパネルの名前 (PANEL_NAMES + 設定の registry.panels の名前)。登録表に無いパネルの印 (missing_panel) に使う。無いときは、印を付けない
//   component_names … 登録表にあるページの部品の名前 (PAGE_COMPONENT_NAMES + registry.pages の名前)。同じく missing_component
//   panel_registry … パネルの登録表 ({ 名前: 部品 }。ihub.core の登録表 + 設定の registry.panels)。差し替えた部品の名前を、同じ参照から引く
//   config_panels … 設定の panels ({ ページの id: { タブの code: 部品 } })。これで差し替えたタブは、実際にその部品が描かれる (resolvePanel の 1 番目) ので、定義の panel より先に出す
//   warn         … 警告を出す関数。(既定は何もしない。警告は、ルート・タブを作るときに出ている)
// 戻り値: [{
//   page_id, origin ('defs' | 'config' | 'data': そのページを最初に足した段), layers (重なっている段の並び),
//   path (配列。無ければ []), path_source, frame ('tabs' | 'component'。書いていなければ 'tabs'), frame_source (書いていなければ null),
//   component (無ければ null), component_source, missing_component,
//   tabs: { selected, selected_source, order_source (並びを決めた段。無ければ null), list: [{ ...タブの項目, source (タブを足した段), fields (項目名 → 決めた段), missing_panel, protected (隠せないタブ),
//           override_panel (設定の panels で差し替えた部品の名前。無ければ null。実際に描かれるのは、これ),
//           override_source ('registry': 登録表の名前 | 'display_name': 部品の displayName | 'unnamed': 名前が決まらない。無ければ null) }], hidden: [{ code, source }] },
//   tab_count,
// }]
// 並びは、既定のページの並び → 設定・data/ で足したページ (id 順)。
// 設定の panels で差し替えた部品の名前を決める。(Function.name は使わない。本番ビルドでは、圧縮で関数の名前が縮む (例: AppDfd → he) ので、開発と本番で出方が変わるため)
//   1. 登録表 (panel_registry) に、同じ部品 (同じ参照) があれば、その登録名
//   2. 部品の displayName (文字列)
//   3. どちらも無ければ、名前は決まらない ('(設定の部品)')
// 戻り値: { name, source: 'registry' | 'display_name' | 'unnamed' }
export const UNNAMED_COMPONENT = '(設定の部品)';

export function overrideName (Component, panel_registry) {
    for (const [name, registered] of Object.entries(panel_registry || {}))
        if (registered===Component)
            return { name, source: 'registry' };

    if (typeof Component?.displayName==='string' && Component.displayName.length > 0)
        return { name: Component.displayName, source: 'display_name' };

    return { name: UNNAMED_COMPONENT, source: 'unnamed' };
}

export function pageDefinitions ({ defs, config_tabs, config_pages, data_pages, local_pages, panel_names, component_names, panel_registry, config_panels, warn = ()=> {} } = {}) {
    const isObject = (v)=> v!==null && typeof v==='object' && !Array.isArray(v);
    const keys = (o)=> isObject(o) ? Object.keys(o) : [];

    const extra = [...new Set([...keys(config_tabs), ...keys(config_pages), ...keys(data_pages)])]
        .filter(id=> !(defs && id in defs) && PAGE_ID_PATTERN.test(id))
        .sort();

    const panels = panel_names ? new Set(panel_names) : null;
    const components = component_names ? new Set(component_names) : null;

    return [...keys(defs), ...extra].map(id=> {
        const { page, sources } = layerPage(id, { defs, config_pages, data_pages, warn });
        const { tabs, sources: tab_sources } = pageTabsWithSources(id, { defs, config_tabs, data_pages, local_pages, warn });

        const in_defs = !!defs?.[id];
        const in_config = isObject(config_tabs) && id in config_tabs || isObject(config_pages) && id in config_pages;
        const in_data = isObject(data_pages) && id in data_pages;
        const in_local = isObject(local_pages) && id in local_pages;

        const layers = [in_defs && 'defs', in_config && 'config', in_data && 'data', in_local && 'local'].filter(Boolean);
        const component = page.component ?? null;

        return {
            page_id: id,
            origin: layers[0] ?? 'data',
            layers,
            path: [page.path ?? []].flat(),
            path_source: sources.path ?? null,
            frame: page.frame ?? 'tabs',
            frame_source: sources.frame ?? null,
            component,
            component_source: sources.component ?? null,
            missing_component: !!(component && components && !components.has(component)),
            tabs: {
                selected: tabs.selected,
                selected_source: tab_sources.selected,
                order_source: tab_sources.order ?? null,
                list: tabs.list.map(tab=> {
                    // 設定の panels[ページの id][タブの code] があれば、実際には、その部品が描かれる。(resolvePanel の 1 番目)
                    const override = config_panels?.[id]?.[tab.code];
                    const named = override ? overrideName(override, panel_registry) : null;

                    return {
                        ...tab,
                        source: tab_sources.tabs[tab.code]?.source ?? null,
                        fields: tab_sources.tabs[tab.code]?.fields ?? {},
                        override_panel: named?.name ?? null,
                        override_source: named?.source ?? null,
                        missing_panel: !!(!override && tab.panel && panels && !panels.has(tab.panel)),
                        protected: isProtectedTab(id, tab.code),
                    };
                }),
                hidden: tab_sources.hidden,
            },
            tab_count: tabs.list.length,
        };
    });
}

// パネルの一覧。(登録表の名前と、使われている名前。どのページのどのタブで使っているか)
//   pages        … pageDefinitions の戻り値
//   panel_names  … ihub.core の登録表の名前 (PANEL_NAMES)
//   app_names    … アプリが config の registry.panels で足した名前
// 設定の panels で差し替えたタブ (override_panel) は、差し替えた部品の名前で数える。定義の panel の名前では、数えない
//   登録名が決まったとき (override_source が 'registry') は、その登録名の行にまとめる。(source は、その名前の登録元)
//   displayName だけ・名前が決まらないときは、その名前の行 (source は 'config')。名前が決まらない部品は、'(設定の部品)' の 1 行にまとまるが、used_by には全部並ぶ
// 戻り値: [{ name, source ('ihub.core' | 'app' | 'config' | null: 登録表に無い), used_by: [{ page_id, code }], missing }] 名前順
export function panelUsage ({ pages = [], panel_names = [], app_names = [] } = {}) {
    const rows = new Map();
    const row = (name, as_config = false)=> {
        if (!rows.has(name))
            rows.set(name, { name, source: panel_names.includes(name) ? 'ihub.core' : (app_names.includes(name) ? 'app' : (as_config ? 'config' : null)), used_by: [] });

        return rows.get(name);
    };

    for (const name of [...panel_names, ...app_names])
        row(name);

    for (const page of pages)
        for (const tab of page.tabs.list)
            if (tab.override_panel)
                row(tab.override_panel, tab.override_source!=='registry').used_by.push({ page_id: page.page_id, code: tab.code });
            else if (tab.panel)
                row(tab.panel).used_by.push({ page_id: page.page_id, code: tab.code });

    return [...rows.values()]
        .map(r=> ({ ...r, missing: r.source===null }))
        .sort((a, b)=> a.name < b.name ? -1 : (a.name > b.name ? 1 : 0));
}
