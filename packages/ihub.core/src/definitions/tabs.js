// タブの定義を扱う、素の関数。(import しない。node --test で、そのまま検査できる)
// usePageTabs.js (hooks/) から、mergeTabs として公開している。(yanqirenshi/iHub#301)

// タブの重ねの 1 段分。(mergeTabs・pageTabs と、出どころを返す pageTabsWithSources が、同じこの関数を使う。重ね方を 2 つ書かない。yanqirenshi/iHub#328)
// state は { tabs: { selected, list }, sources } で、sources は、項目ごとの出どころ。
//   sources.selected … 初めのタブを決めた段の名前
//   sources.tabs     … { タブの code: { source: そのタブを足した段, fields: { 項目名: その項目を決めた段 } } }
//   sources.hidden   … 消されたタブ [{ code, source: 消した段 }]
// 段の名前 (source) は、'defs' (ページの定義)・'config' (設定の tabs)・'data' (data/ui/pages) など。
function initialTabs (def, source) {
    const tabs = def || { selected: null, list: [] };

    return {
        tabs,
        sources: {
            selected: source,
            // 出どころは、形の整ったタブだけ控える。(形の崩れた def でも、落ちない。mergeTabs が、これまでどおり def をそのまま返せるように)
            tabs: Object.fromEntries((Array.isArray(tabs.list) ? tabs.list : []).filter(t=> t && typeof t==='object').map(t=> [t.code, { source, fields: Object.fromEntries(Object.keys(t).map(k=> [k, source])) }])),
            hidden: [],
        },
    };
}

function layerTabs (state, override, source) {
    if (!override)
        return state;

    const base = state.tabs;
    let list = [...base.list];
    const tab_sources = { ...state.sources.tabs };
    let hidden = [...state.sources.hidden];

    for (const tab of override.list || []) {
        const index = list.findIndex(t=> t.code===tab.code);

        if (tab.hidden) {
            if (index >= 0) {
                list.splice(index, 1);
                delete tab_sources[tab.code];
                hidden.push({ code: tab.code, source });
            }
        } else if (index >= 0) {
            list[index] = { ...list[index], ...tab };
            tab_sources[tab.code] = {
                ...tab_sources[tab.code],
                // code は、タブの鍵なので、重ねても、出どころは変わらない。
                fields: { ...tab_sources[tab.code].fields, ...Object.fromEntries(Object.keys(tab).filter(k=> k!=='code').map(k=> [k, source])) },
            };
        } else {
            list.push(tab);
            tab_sources[tab.code] = { source, fields: Object.fromEntries(Object.keys(tab).map(k=> [k, source])) };
            hidden = hidden.filter(h=> h.code!==tab.code);
        }
    }

    const wanted = override.selected ?? base.selected;
    const selected = list.some(t=> t.code===wanted) ? wanted : (list[0]?.code ?? null);

    return {
        tabs: {
            ...base,
            // 既定のタブを消したときは、先頭のタブにする。
            selected,
            list,
        },
        sources: {
            // 重ねた段が決めたとき (override.selected があり、そのタブが残るとき・先頭に戻したとき) は、この段。
            selected: (override.selected!=null && selected===override.selected) || selected!==wanted ? source : state.sources.selected,
            tabs: tab_sources,
            hidden,
        },
    };
}

// 既定のタブ (def) に、アプリのタブ (override。設定の tabs[pageId]) を重ねる。
//   selected … 上書きする
//   list     … code が同じものは重ね (既定のタブの項目に、アプリのタブの項目を上書きする。panel・props は、アプリが書かないかぎり残る)、無いものは末尾に足す。{ code, hidden: true } は、そのタブを消す
export function mergeTabs (def, override) {
    // 上書きが無いときは、これまでどおり、def をそのまま返す。(形を確かめない。公開 API の動きは変えない)
    if (!override)
        return def || { selected: null, list: [] };

    return layerTabs(initialTabs(def, 'defs'), override, 'config').tabs;
}

// タブ (tab) に出すパネルの部品を引く。(yanqirenshi/iHub#300)
// 引く順:
//   1. config_panels[code] … 設定の panels[pageId] の、部品
//   2. props_panels[code]  … <TabbedPage panels={...}> の、部品
//   3. registry[tab.panel] … パネルの登録表の、名前 (tab.panel) の部品
//   4. どれも無いとき … tab.panel があれば、見つからない名前 (missing) を返す。tab.panel も無いときは、何も出さない (いまどおり)
// 戻り値: { Panel, missing }  (Panel は部品か null。missing は、見つからなかった名前か null)
export function resolvePanel (tab, { config_panels, props_panels, registry } = {}) {
    if (!tab)
        return { Panel: null, missing: null };

    const code = tab.code;

    const Panel = config_panels?.[code] ?? props_panels?.[code] ?? (tab.panel ? registry?.[tab.panel] : null) ?? null;

    if (Panel)
        return { Panel, missing: null };

    return { Panel: null, missing: tab.panel ?? null };
}

// タブのパネルの key。(React が、タブを切り替えたときに、パネルを作り直すための値。yanqirenshi/iHub#308)
// 同じパネル (例: Wbs) を、同じページの 2 つのタブに、別の props (start_id) で出すと、<Panel> が同じ部品になり、
// key が無いと、React は部品を作り直さない。(最初に開いたタブの表が、切り替えても残る)
// タブの code は、ページの中で重ならないので、これを key にする。(これまで、タブごとに別の部品だったときと、同じ動きになる)
export function panelKey (tab) {
    return tab?.code ?? null;
}

// ---- data/ の ui/pages (画面の定義) を重ねる (yanqirenshi/iHub#310) ----

// data/ui/pages.json の 1 ページ分 (page) を、重ねられる形に整える。形の崩れた所は捨てて、console.warn を出す。
// ihub-srv の GET /api/data は、検証せずにファイルを返す。(エディタで直したファイルを、スキーマに合わないまま読み直したとき)
// そのため、画面の側でも、スキーマ (ihub.srv の schemas/ui/pages.schema.json) と同じ決まりで確かめ、描けるものだけで描く。
// この確かめは、data/ の定義だけに掛ける。(設定の tabs と PAGE_DEFS は、これまでどおり。アプリが設定で大文字の code などを使っていても、壊さない)
//   - ページの id が ^PAGE_[A-Z0-9_]+$ に合わない・page がオブジェクトでない … ページごと捨てる (null を返す)
//   - ページの項目が path・frame・component・tabs 以外 / tabs の項目が selected・list 以外 / タブの項目が code・label・panel・props・hidden 以外 … その項目を捨てる (書き間違いを知らせる)
//   - frame が "tabs"・"component" でない・tabs がオブジェクトでない … その項目を捨てる
//   - path が PATH_PATTERN に合わない文字列 (配列は、合わない要素) … 捨てる。配列が空になったら、path ごと捨てる
//   - component が ^[A-Z][A-Za-z0-9]*$ に合わない … 捨てる
//   - tabs.selected が空でない文字列でない … 捨てる。tabs.list が配列でない … 捨てる
//   - list の項目が、オブジェクトでない・code が ^[a-z0-9][a-z0-9-]*$ に合わない … そのタブを捨てる
//   - 項目の label が文字列でない・panel が ^[A-Z][A-Za-z0-9]*$ に合わない・props がオブジェクトでない・hidden が true でない … その項目だけ捨てる
// 戻り値: { path?, frame?, component?, tabs? } か null。(warn は、警告を出す関数。既定は console.warn。テスト用に差し替えられる)
const PAGE_ID_PATTERN = /^PAGE_[A-Z0-9_]+$/;
const TAB_CODE_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const PANEL_NAME_PATTERN = /^[A-Z][A-Za-z0-9]*$/;
// ページの URL (path)。/ で始まり、各区切りは小文字・数字・- . か :パラメータ。/api/ で始まるものは、API の URL と重なるので使えない。(ihub.srv の ui/pages のスキーマと同じ)
export const PATH_PATTERN = /^\/(?!api\/)([a-z0-9.-]+|:[a-z_]+)?(\/([a-z0-9.-]+|:[a-z_]+))*$/;

export function normalizePage (page, page_id = '', warn = console.warn) {
    const where = `ui/pages ${page_id}`.trim();
    const isObject = (v)=> v!==null && typeof v==='object' && !Array.isArray(v);
    const isText = (v)=> typeof v==='string' && v.length > 0;

    // 知らない項目 (書き間違い) を知らせる。
    const unknownKeys = (object, known, label)=> {
        for (const key of Object.keys(object))
            if (!known.includes(key))
                warn(`${where}: ${label}に知らない項目 ${key} があるので、読み飛ばします。(書き間違いではありませんか)`);
    };

    if (page_id && !PAGE_ID_PATTERN.test(page_id)) {
        warn(`${where}: ページの id は、PAGE_ で始まる大文字・数字・_ にしてください。読み飛ばします。`);
        return null;
    }

    if (!isObject(page)) {
        warn(`${where}: ページの定義がオブジェクトではないので、読み飛ばします。`);
        return null;
    }

    unknownKeys(page, ['path', 'frame', 'component', 'tabs'], 'ページの定義');

    const result = {};

    if (page.frame !== undefined) {
        if (page.frame==='tabs' || page.frame==='component')
            result.frame = page.frame;
        else
            warn(`${where}: frame は "tabs" か "component" です。(${JSON.stringify(page.frame)}) 読み飛ばします。`);
    }

    if (page.path !== undefined) {
        const paths = [page.path].flat().filter(p=> {
            const ok = typeof p==='string' && PATH_PATTERN.test(p);

            if (!ok)
                warn(`${where}: path は、/ で始まる小文字・数字・- . か :パラメータの URL にしてください。(/api/ で始めない) (${JSON.stringify(p)}) 読み飛ばします。`);

            return ok;
        });

        if (paths.length > 0)
            result.path = Array.isArray(page.path) ? paths : paths[0];
    }

    if (page.component !== undefined) {
        if (typeof page.component==='string' && PANEL_NAME_PATTERN.test(page.component))
            result.component = page.component;
        else
            warn(`${where}: component は、大文字で始まる英数字にしてください。(${JSON.stringify(page.component)}) 読み飛ばします。`);
    }

    if (page.tabs !== undefined) {
        if (!isObject(page.tabs)) {
            warn(`${where}: tabs がオブジェクトではないので、読み飛ばします。`);
        } else {
            unknownKeys(page.tabs, ['selected', 'list'], 'tabs');

            const tabs = {};

            if (page.tabs.selected !== undefined) {
                if (isText(page.tabs.selected))
                    tabs.selected = page.tabs.selected;
                else
                    warn(`${where}: tabs.selected が文字列ではないので、読み飛ばします。`);
            }

            if (page.tabs.list !== undefined) {
                if (!Array.isArray(page.tabs.list)) {
                    warn(`${where}: tabs.list が配列ではないので、読み飛ばします。`);
                } else {
                    tabs.list = [];

                    page.tabs.list.forEach((tab, i)=> {
                        if (!isObject(tab) || typeof tab.code!=='string' || !TAB_CODE_PATTERN.test(tab.code)) {
                            warn(`${where}: tabs.list[${i}] は、code が小文字・数字・- の文字列ではないタブなので、読み飛ばします。(code=${JSON.stringify(tab?.code)})`);
                            return;
                        }

                        unknownKeys(tab, ['code', 'label', 'panel', 'props', 'hidden'], `タブ ${tab.code} `);

                        const item = { code: tab.code };

                        if (tab.label !== undefined) {
                            if (typeof tab.label==='string')
                                item.label = tab.label;
                            else
                                warn(`${where}: タブ ${tab.code} の label が文字列ではないので、読み飛ばします。`);
                        }

                        if (tab.panel !== undefined) {
                            if (typeof tab.panel==='string' && PANEL_NAME_PATTERN.test(tab.panel))
                                item.panel = tab.panel;
                            else
                                warn(`${where}: タブ ${tab.code} の panel は、大文字で始まる英数字にしてください。(${JSON.stringify(tab.panel)}) 読み飛ばします。`);
                        }

                        if (tab.props !== undefined) {
                            if (isObject(tab.props))
                                item.props = tab.props;
                            else
                                warn(`${where}: タブ ${tab.code} の props がオブジェクトではないので、読み飛ばします。`);
                        }

                        if (tab.hidden !== undefined) {
                            if (tab.hidden===true)
                                item.hidden = true;
                            else
                                warn(`${where}: タブ ${tab.code} の hidden は true だけです。読み飛ばします。`);
                        }

                        tabs.list.push(item);
                    });
                }
            }

            result.tabs = tabs;
        }
    }

    // 項目どうしの組み合わせ。(ihub.srv の checkUiPages と同じ決まり。data/ に書かれた 1 件だけで見る。
    // ihub.srv は、これを「誤り」にするが、画面は描けるものだけで描くので、合わない項目だけ捨てて、warn を出す。ページごとは捨てない)
    //   - frame が "component" のときの tabs … 捨てる (部品を出すので、tabs は使わない)
    //   - frame が "component" でないときの component … 捨てる (frame を書かずに component だけ書いても、タブのページの component は使わない)
    //   - frame が "component" で component が無い … 既定に component があるかもしれないので、ここでは見ない (pageRoutes が、重ねた結果で見る)
    if (result.frame==='component' && result.tabs !== undefined) {
        warn(`${where}: frame が "component" のページには、tabs は書けません。tabs を読み飛ばします。`);
        delete result.tabs;
    }

    if (result.component !== undefined && result.frame !== 'component') {
        warn(`${where}: component は、frame が "component" のときだけ書けます。component を読み飛ばします。(frame を "component" にしてください)`);
        delete result.component;
    }

    return result;
}

// ページ (page_id) のタブを、既定 → 設定 → data/ の順に重ねる。(右ほど強い)
//   defs        … ページの定義 (definitions/pages.js の PAGE_DEFS)
//   config_tabs … 設定の tabs ({ ページの id: { selected, list } })
//   data_pages  … data/ui/pages.json の中身 ({ ページの id: { frame, tabs } })。undefined・null・オブジェクトでないときは、無いのと同じ
//   warn        … normalizePage に渡す、警告を出す関数
// どれも無いページは、{ selected: null, list: [] }。(既定が無いページを、data/ だけで足せる)
// 項目ごとの出どころも要るときは、pageTabsWithSources。(重ね方は、これと同じ関数を使うので、結果がずれない)
export function pageTabs (page_id, opts) {
    return pageTabsWithSources(page_id, opts).tabs;
}

// pageTabs と同じ重ねで、{ tabs, sources } を返す。(Pages タブで、どこから来たかを見せる。yanqirenshi/iHub#328)
//   tabs    … pageTabs と同じ { selected, list }
//   sources … { selected: 初めのタブを決めた段, tabs: { code: { source: タブを足した段, fields: { 項目: 決めた段 } } }, hidden: [{ code, source }] }
//             段は 'defs'・'config'・'data'
export function pageTabsWithSources (page_id, { defs, config_tabs, data_pages, warn } = {}) {
    let state = layerTabs(initialTabs(defs?.[page_id]?.tabs, 'defs'), config_tabs?.[page_id], 'config');

    const own = data_pages!==null && typeof data_pages==='object' && !Array.isArray(data_pages) ? data_pages[page_id] : undefined;

    if (own === undefined)
        return state;

    return layerTabs(state, normalizePage(own, page_id, warn)?.tabs, 'data');
}

// アプリが config の registry.panels (パネル)・registry.pages (ページの部品) で足す名前を確かめる。(resolveConfig が、起動時に呼ぶ)
//   builtin_names … ihub.core の登録表の名前の一覧 (PANEL_NAMES・PAGE_COMPONENT_NAMES)
//   items         … アプリの registry.panels・registry.pages ({ 名前: 部品 })。無いときは何もしない
//   key           … 'panels' か 'pages'
// 名前の書き方は、data/ui/pages のスキーマの panel・component と同じ (大文字で始まる英数字)。
// ihub.core の名前とぶつかるものは、黙って入れ替えず、エラーで止める。(ihub.core が後から同じ名前を足したときも、気づける)
function checkRegistry (builtin_names, items, key, noun) {
    if (items===undefined || items===null)
        return;

    if (typeof items!=='object' || Array.isArray(items))
        throw new Error(`IHub の設定の registry.${key} は、{ 名前: 部品 } のオブジェクトにしてください。`);

    for (const [name, Item] of Object.entries(items)) {
        if (!/^[A-Z][A-Za-z0-9]*$/.test(name))
            throw new Error(`IHub の設定の registry.${key} の名前 "${name}" は、大文字で始まる英数字にしてください。(例: App${key==='panels' ? 'Dfd' : 'Home'})`);

        if (builtin_names.includes(name))
            throw new Error(`IHub の設定の registry.${key} の ${name} は、iHub の${noun}と同じ名前です。アプリの名前を前に付けるなどして、別の名前にしてください。(例: App${name})`);

        if (!Item)
            throw new Error(`IHub の設定の registry.${key} の ${name} に、部品がありません。`);
    }
}

export function checkRegistryPanels (builtin_names, panels) {
    checkRegistry(builtin_names, panels, 'panels', 'パネル');
}

export function checkRegistryPages (builtin_names, pages) {
    checkRegistry(builtin_names, pages, 'pages', 'ページの部品');
}
