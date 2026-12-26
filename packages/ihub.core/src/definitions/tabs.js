// タブの定義を扱う、素の関数。(import しない。node --test で、そのまま検査できる)
// usePageTabs.js (hooks/) から、mergeTabs として公開している。(yanqirenshi/iHub#301)

// タブの重ねの 1 段分。(mergeTabs・pageTabs と、出どころを返す pageTabsWithSources が、同じこの関数を使う。重ね方を 2 つ書かない。yanqirenshi/iHub#328)
// state は { tabs: { selected, list }, sources } で、sources は、項目ごとの出どころ。
//   sources.selected … 初めのタブを決めた段の名前
//   sources.tabs     … { タブの code: { source: そのタブを足した段, fields: { 項目名: その項目を決めた段 } } }
//   sources.hidden   … 消されたタブ [{ code, source: 消した段 }]
//   sources.order    … 並び (tabs.order) を決めた段。書いた段が無ければ null
// 段の名前 (source) は、'defs' (ページの定義)・'config' (設定の tabs)・'data' (data/ui/pages)・'local' (local/pages) など。
function initialTabs (def, source) {
    const tabs = def || { selected: null, list: [] };

    return {
        tabs,
        sources: {
            selected: source,
            // 出どころは、形の整ったタブだけ控える。(形の崩れた def でも、落ちない。mergeTabs が、これまでどおり def をそのまま返せるように)
            tabs: Object.fromEntries((Array.isArray(tabs.list) ? tabs.list : []).filter(t=> t && typeof t==='object').map(t=> [t.code, { source, fields: Object.fromEntries(Object.keys(t).map(k=> [k, source])) }])),
            hidden: [],
            order: null,
        },
    };
}

// 重ねたあとのタブ (list) を、order の並びにする。(書いていないタブは、後ろに、元の並びで)
// 次の order は、読み飛ばして、warn を出す。(結果は、そのほかの code だけで決まる)
//   - 配列でない … order ごと
//   - 文字列でない要素 / 重なった code (先の 1 つを使う) / list に無い code (この段で hidden にしたタブは、無くて当たり前なので、黙る)
// order が無い (undefined) ときは、何もしない。
function applyOrder (list, order, { warn, where, hidden_codes }) {
    if (order===undefined)
        return list;

    const label = `${where ? `${where}: ` : ''}tabs.order`;

    if (!Array.isArray(order)) {
        warn(`${label} が配列ではないので、読み飛ばします。`);
        return list;
    }

    const picked = [];
    const used = new Set();

    for (const code of order) {
        if (typeof code!=='string') {
            warn(`${label} に、文字列ではない要素 (${JSON.stringify(code)}) があるので、読み飛ばします。`);
            continue;
        }

        if (used.has(code)) {
            warn(`${label} に、code ${code} が重なっているので、先の 1 つだけ使います。`);
            continue;
        }

        used.add(code);

        const tab = list.find(t=> t.code===code);

        if (tab)
            picked.push(tab);
        else if (!hidden_codes.has(code))
            warn(`${label} の code ${code} のタブはないので、読み飛ばします。`);
    }

    return [...picked, ...list.filter(t=> !picked.includes(t))];
}

// opts は { warn (既定は console.warn), where (警告の頭に付ける、ページの id など) }。
function layerTabs (state, override, source, { warn = console.warn, where = '' } = {}) {
    if (!override)
        return state;

    const base = state.tabs;
    let list = [...base.list];
    const tab_sources = { ...state.sources.tabs };
    let hidden = [...state.sources.hidden];
    // この段で消したタブ。({ code: { tab, sources } }) 同じ段で、同じ code のタブを足し直したときに、消す前の項目を引き継ぐ。(yanqirenshi/iHub#335)
    // 並びを変えるために「消して、足し直す」書き方 (0.14.0 までの設定) で、既定の panel・props が落ちないように。
    // 控えるのは、この段のあいだだけ。(別の段では、引き継がない)
    const removed = {};

    for (const tab of override.list || []) {
        const index = list.findIndex(t=> t.code===tab.code);

        if (tab.hidden) {
            if (index >= 0) {
                removed[tab.code] = { tab: list[index], sources: tab_sources[tab.code] };
                list.splice(index, 1);
                delete tab_sources[tab.code];
                hidden.push({ code: tab.code, source });
            }
        } else if (index < 0 && removed[tab.code]) {
            // 足し直し。消す前のタブに重ねて、末尾に足す。(設定が書いた項目が勝つ)
            // 出どころ: タブを足した段 (source) は、もとの段のまま。(Pages タブで、新しいタブに見せない) 設定が書いた項目だけ、この段。
            const prev = removed[tab.code];

            list.push({ ...prev.tab, ...tab });
            tab_sources[tab.code] = {
                source: prev.sources?.source ?? source,
                fields: { ...prev.sources?.fields, ...Object.fromEntries(Object.keys(tab).filter(k=> k!=='code').map(k=> [k, source])) },
            };
            hidden = hidden.filter(h=> h.code!==tab.code);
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

    // 並び (tabs.order)。タブを重ねたあと、初めのタブ (selected) を決める前に、並べ替える。(先頭のタブに戻すときの「先頭」は、並べたあとの先頭)
    // (隠されたタブ — この段で隠したものも、前の段が隠したものも — の code は、list に無くて当たり前なので、警告しない)
    list = applyOrder(list, override.order, { warn, where, hidden_codes: new Set(hidden.map(h=> h.code)) });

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
            // 並びを決めた段。(order を書いた、いちばん後ろの段。書いていないときは null)
            order: Array.isArray(override.order) ? source : (state.sources.order ?? null),
        },
    };
}

// 既定のタブ (def) に、アプリのタブ (override。設定の tabs[pageId]) を重ねる。
//   selected … 上書きする
//   list     … code が同じものは重ね (既定のタブの項目に、アプリのタブの項目を上書きする。panel・props は、アプリが書かないかぎり残る)、無いものは末尾に足す。{ code, hidden: true } は、そのタブを消す
//              消したタブを、同じ list の中で、同じ code で足し直したときは、消す前のタブの項目 (panel・props など) を引き継いで、末尾に足す。(0.20.1 から)
//   order    … 重ねたあとの並び (タブの code の配列)。書いていないタブは、後ろに、元の並びで。(0.20.0 から)
//              配列でない・文字列でない要素・重なった code・list に無い code は、警告 (warn) を出して読み飛ばす
// warn は、警告を出す関数。(既定は console.warn。order を書かないかぎり、警告は出ない)
export function mergeTabs (def, override, warn = console.warn) {
    // 上書きが無いときは、これまでどおり、def をそのまま返す。(形を確かめない。公開 API の動きは変えない)
    if (!override)
        return def || { selected: null, list: [] };

    return layerTabs(initialTabs(def, 'defs'), override, 'config', { warn: typeof warn==='function' ? warn : console.warn }).tabs;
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

// opts は、local/pages 用の切り替え。(省くと、data/ui/pages として確かめる)
//   name  … 警告の頭に付ける名前。(既定は 'ui/pages')
//   local … true のとき、local/pages として確かめる。書けるのは、tabs の selected・order・list (各タブは code・hidden) だけ。
//           path・frame・component・label・panel・props は、知らない項目として捨てる。(ihub.srv の schemas/local/pages.schema.json と同じ)
// tabs.order (タブの code の並び) は、どちらでも書ける。配列でない … 捨てる / code の書き方が合わない要素 … その要素を捨てる / 重なった code … 先の 1 つだけ使う
export function normalizePage (page, page_id = '', warn = console.warn, { name = 'ui/pages', local = false } = {}) {
    const where = `${name} ${page_id}`.trim();
    const isObject = (v)=> v!==null && typeof v==='object' && !Array.isArray(v);
    const isText = (v)=> typeof v==='string' && v.length > 0;

    const PAGE_KEYS = local ? ['tabs'] : ['path', 'frame', 'component', 'tabs'];
    const TAB_KEYS = local ? ['code', 'hidden'] : ['code', 'label', 'panel', 'props', 'hidden'];
    const hint = local ? ' (local/pages に書けるのは、tabs の selected・order・list の hidden だけです)' : '';

    // 知らない項目 (書き間違い) を知らせる。
    const unknownKeys = (object, known, label)=> {
        for (const key of Object.keys(object))
            if (!known.includes(key))
                warn(`${where}: ${label}に知らない項目 ${key} があるので、読み飛ばします。(書き間違いではありませんか)${hint}`);
    };

    if (page_id && !PAGE_ID_PATTERN.test(page_id)) {
        warn(`${where}: ページの id は、PAGE_ で始まる大文字・数字・_ にしてください。読み飛ばします。`);
        return null;
    }

    if (!isObject(page)) {
        warn(`${where}: ページの定義がオブジェクトではないので、読み飛ばします。`);
        return null;
    }

    unknownKeys(page, PAGE_KEYS, 'ページの定義');

    const result = {};

    if (!local && page.frame !== undefined) {
        if (page.frame==='tabs' || page.frame==='component')
            result.frame = page.frame;
        else
            warn(`${where}: frame は "tabs" か "component" です。(${JSON.stringify(page.frame)}) 読み飛ばします。`);
    }

    if (!local && page.path !== undefined) {
        const paths = [page.path].flat().filter(p=> {
            const ok = typeof p==='string' && PATH_PATTERN.test(p);

            if (!ok)
                warn(`${where}: path は、/ で始まる小文字・数字・- . か :パラメータの URL にしてください。(/api/ で始めない) (${JSON.stringify(p)}) 読み飛ばします。`);

            return ok;
        });

        if (paths.length > 0)
            result.path = Array.isArray(page.path) ? paths : paths[0];
    }

    if (!local && page.component !== undefined) {
        if (typeof page.component==='string' && PANEL_NAME_PATTERN.test(page.component))
            result.component = page.component;
        else
            warn(`${where}: component は、大文字で始まる英数字にしてください。(${JSON.stringify(page.component)}) 読み飛ばします。`);
    }

    if (page.tabs !== undefined) {
        if (!isObject(page.tabs)) {
            warn(`${where}: tabs がオブジェクトではないので、読み飛ばします。`);
        } else {
            unknownKeys(page.tabs, ['selected', 'order', 'list'], 'tabs');

            const tabs = {};

            if (page.tabs.selected !== undefined) {
                if (isText(page.tabs.selected))
                    tabs.selected = page.tabs.selected;
                else
                    warn(`${where}: tabs.selected が文字列ではないので、読み飛ばします。`);
            }

            if (page.tabs.order !== undefined) {
                if (!Array.isArray(page.tabs.order)) {
                    warn(`${where}: tabs.order が配列ではないので、読み飛ばします。`);
                } else {
                    tabs.order = [];

                    for (const code of page.tabs.order) {
                        if (typeof code!=='string' || !TAB_CODE_PATTERN.test(code))
                            warn(`${where}: tabs.order に、code が小文字・数字・- の文字列ではない要素があるので、読み飛ばします。(${JSON.stringify(code)})`);
                        else if (tabs.order.includes(code))
                            warn(`${where}: tabs.order に、code ${code} が重なっているので、先の 1 つだけ使います。`);
                        else
                            tabs.order.push(code);
                    }
                }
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

                        unknownKeys(tab, TAB_KEYS, `タブ ${tab.code} `);

                        const item = { code: tab.code };

                        if (!local && tab.label !== undefined) {
                            if (typeof tab.label==='string')
                                item.label = tab.label;
                            else
                                warn(`${where}: タブ ${tab.code} の label が文字列ではないので、読み飛ばします。`);
                        }

                        if (!local && tab.panel !== undefined) {
                            if (typeof tab.panel==='string' && PANEL_NAME_PATTERN.test(tab.panel))
                                item.panel = tab.panel;
                            else
                                warn(`${where}: タブ ${tab.code} の panel は、大文字で始まる英数字にしてください。(${JSON.stringify(tab.panel)}) 読み飛ばします。`);
                        }

                        if (!local && tab.props !== undefined) {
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

// local/pages (自分だけのタブの表示と並び) の 1 ページ分 (page) を、重ねられる形に整える。(normalizePage の local 版)
// 書けるのは、tabs の selected・order・list ({ code, hidden: true }) だけ。形の崩れた所は捨てて、warn を出す。
// 戻り値: { tabs? } か null
export function normalizeLocalPage (page, page_id = '', warn = console.warn) {
    return normalizePage(page, page_id, warn, { name: 'local/pages', local: true });
}

// 自分でも戻れなくなるのを防ぐ、隠せないタブ。(アカウントのページの Pages タブ。local/pages で隠そうとしても、隠さない)
// 画面の操作も、このタブには出さない。(definitions/localPages.js)
export const PROTECTED_TABS = { PAGE_ACCOUNT: ['pages'] };

export function isProtectedTab (page_id, code) {
    return !!PROTECTED_TABS[page_id]?.includes(code);
}

// local/pages を、そのまま重ねてよいかを見て、重ねてはいけないものを取り除いた tabs を返す。(もとの tabs は変えない。取り除くものは、warn を出す)
// local/pages は、自分だけの「表示と並び」なので、重ねられるのは、いまあるタブの hidden と、order と、selected だけ。
//   1. list … hidden: true で、いまあるタブ (state.tabs.list) を指すものだけ残す。
//      hidden でない項目は、何も重ねないので捨てる。(タブは足せない。足すと、panel の無いタブができる)
//      いまのタブに無い code は、捨てる。(前の段が隠したタブへの hidden は、黙って捨てる。どの段にも無い code は、warn)
//   2. 隠せないタブ (PROTECTED_TABS) の hidden … 取り除く
//   3. 取り除いたあと、重ねるとそのページのタブが 1 つも残らないとき … hidden を全部取り除く。(空のページにしない)
//   4. selected が、重ねたあとに残らないタブ (隠れた・無い) を指すとき … selected を取り除く。(前の段の selected が、残っていれば、それを使う)
function guardLocalTabs (page_id, state, local_tabs, warn, where) {
    if (!local_tabs)
        return local_tabs;

    const base_codes = (Array.isArray(state.tabs?.list) ? state.tabs.list : []).map(t=> t.code);
    const earlier_hidden = new Set(state.sources.hidden.map(h=> h.code));
    const result = { ...local_tabs };

    if (Array.isArray(local_tabs.list)) {
        let list = local_tabs.list.filter(tab=> {
            if (!base_codes.includes(tab.code)) {
                if (!earlier_hidden.has(tab.code))
                    warn(`${where}: タブ ${tab.code} はないので、読み飛ばします。`);

                return false;
            }

            if (!tab.hidden)
                return false;

            if (isProtectedTab(page_id, tab.code)) {
                warn(`${where}: タブ ${tab.code} は、隠せません。読み飛ばします。(このタブから、定義を直すため)`);
                return false;
            }

            return true;
        });

        if (base_codes.length > 0 && base_codes.every(code=> list.some(t=> t.code===code))) {
            warn(`${where}: すべてのタブを隠すことはできません。hidden を読み飛ばします。`);
            list = [];
        }

        result.list = list;
    }

    if (result.selected !== undefined) {
        const hidden = new Set((result.list || []).map(t=> t.code));

        if (!base_codes.includes(result.selected) || hidden.has(result.selected)) {
            warn(`${where}: 初めに開くタブ ${result.selected} は、ないか隠れているので、読み飛ばします。`);
            delete result.selected;
        }
    }

    return result;
}

// local/pages のファイル全体の形を確かめる。(オブジェクトでなければ、warn を 1 行出して false を返す)
// 無い (undefined・null。古い ihub.srv・ファイルが無い) ときと、{} のときは、warn を出さずに true を返す。
// ページごとの形は、重ねるとき (normalizeLocalPage) に、ページごとに確かめる。
export function checkLocalPages (local_pages, warn = console.warn) {
    if (local_pages===undefined || local_pages===null)
        return true;

    if (typeof local_pages==='object' && !Array.isArray(local_pages))
        return true;

    warn('local/pages: ファイル全体がオブジェクトではないので、読み飛ばします。({ ページの id: { tabs: {...} } } の形にしてください)');

    return false;
}

// ページ (page_id) のタブを、既定 → 設定 → data/ → local/ の順に重ねる。(右ほど強い)
//   defs        … ページの定義 (definitions/pages.js の PAGE_DEFS)
//   config_tabs … 設定の tabs ({ ページの id: { selected, order, list } })
//   data_pages  … data/ui/pages.json の中身 ({ ページの id: { frame, tabs } })。undefined・null・オブジェクトでないときは、無いのと同じ
//   local_pages … data/local/pages.json の中身 ({ ページの id: { tabs: { selected, order, list } } })。自分だけのタブの表示と並び。
//                 undefined・null・オブジェクトでないとき (古い ihub.srv・ファイルが無い) は、無いのと同じ。
//                 path・frame・component・label・panel・props は、書いてあっても使わない。ルート (pageRoutes)・メニュー (pagePaths) は、local/pages を見ない
//   warn        … normalizePage に渡す、警告を出す関数
// どれも無いページは、{ selected: null, list: [] }。(既定が無いページを、data/ だけで足せる)
// 項目ごとの出どころも要るときは、pageTabsWithSources。(重ね方は、これと同じ関数を使うので、結果がずれない)
export function pageTabs (page_id, opts) {
    return pageTabsWithSources(page_id, opts).tabs;
}

// pageTabs と同じ重ねで、{ tabs, sources } を返す。(Pages タブで、どこから来たかを見せる。yanqirenshi/iHub#328)
//   tabs    … pageTabs と同じ { selected, list }
//   sources … { selected: 初めのタブを決めた段, tabs: { code: { source: タブを足した段, fields: { 項目: 決めた段 } } }, hidden: [{ code, source }], order: 並びを決めた段 }
//             段は 'defs'・'config'・'data'・'local'
export function pageTabsWithSources (page_id, { defs, config_tabs, data_pages, local_pages, warn } = {}) {
    const opts = { warn, where: page_id };
    const own_of = (pages)=> pages!==null && typeof pages==='object' && !Array.isArray(pages) ? pages[page_id] : undefined;

    let state = layerTabs(initialTabs(defs?.[page_id]?.tabs, 'defs'), config_tabs?.[page_id], 'config', opts);

    const own = own_of(data_pages);

    if (own !== undefined)
        state = layerTabs(state, normalizePage(own, page_id, warn)?.tabs, 'data', opts);

    // 自分だけの設定は、いちばん最後 (いちばん強い)。
    const own_local = own_of(local_pages);

    if (own_local !== undefined) {
        const log = warn ?? console.warn;
        const local_tabs = normalizeLocalPage(own_local, page_id, log)?.tabs;

        state = layerTabs(state, guardLocalTabs(page_id, state, local_tabs, log, `local/pages ${page_id}`), 'local', { warn: log, where: `local/pages ${page_id}` });
    }

    return state;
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
