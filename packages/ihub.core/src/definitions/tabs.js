// タブの定義を扱う、素の関数。(import しない。node --test で、そのまま検査できる)
// usePageTabs.js (hooks/) から、mergeTabs として公開している。(yanqirenshi/iHub#301)

// 既定のタブ (def) に、アプリのタブ (override。設定の tabs[pageId]) を重ねる。
//   selected … 上書きする
//   list     … code が同じものは重ね (既定のタブの項目に、アプリのタブの項目を上書きする。panel・props は、アプリが書かないかぎり残る)、無いものは末尾に足す。{ code, hidden: true } は、そのタブを消す
export function mergeTabs (def, override) {
    const base = def || { selected: null, list: [] };

    if (!override)
        return base;

    let list = [...base.list];

    for (const tab of override.list || []) {
        const index = list.findIndex(t=> t.code===tab.code);

        if (tab.hidden) {
            if (index >= 0)
                list.splice(index, 1);
        } else if (index >= 0) {
            list[index] = { ...list[index], ...tab };
        } else {
            list.push(tab);
        }
    }

    const selected = override.selected ?? base.selected;

    return {
        ...base,
        // 既定のタブを消したときは、先頭のタブにする。
        selected: list.some(t=> t.code===selected) ? selected : (list[0]?.code ?? null),
        list,
    };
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
// そのため、画面の側でも形を確かめ、描けるものだけで描く。
//   - page がオブジェクトでない … ページごと捨てる (null を返す)
//   - tabs がオブジェクトでない … tabs を捨てる
//   - tabs.selected が空でない文字列でない … selected を捨てる
//   - tabs.list が配列でない … list を捨てる
//   - list の項目が、オブジェクトでない・code が空でない文字列でない … そのタブを捨てる
//   - 項目の label・panel が文字列でない・props がオブジェクトでない・hidden が true でない … その項目だけ捨てる
// 戻り値: { frame?, tabs? } か null。(warn は、警告を出す関数。既定は console.warn。テスト用に差し替えられる)
export function normalizePage (page, page_id = '', warn = console.warn) {
    const where = `ui/pages ${page_id}`.trim();
    const isObject = (v)=> v!==null && typeof v==='object' && !Array.isArray(v);
    const isText = (v)=> typeof v==='string' && v.length > 0;

    if (!isObject(page)) {
        warn(`${where}: ページの定義がオブジェクトではないので、読み飛ばします。`);
        return null;
    }

    const result = {};

    if (page.frame !== undefined) {
        if (page.frame==='tabs')
            result.frame = page.frame;
        else
            warn(`${where}: frame は "tabs" だけです。(${JSON.stringify(page.frame)}) 読み飛ばします。`);
    }

    if (page.tabs !== undefined) {
        if (!isObject(page.tabs)) {
            warn(`${where}: tabs がオブジェクトではないので、読み飛ばします。`);
        } else {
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
                        if (!isObject(tab) || !isText(tab.code)) {
                            warn(`${where}: tabs.list[${i}] は、code (文字列) の無いタブなので、読み飛ばします。`);
                            return;
                        }

                        const item = { code: tab.code };

                        for (const key of ['label', 'panel']) {
                            if (tab[key] === undefined)
                                continue;

                            if (typeof tab[key]==='string')
                                item[key] = tab[key];
                            else
                                warn(`${where}: タブ ${tab.code} の ${key} が文字列ではないので、読み飛ばします。`);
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

    return result;
}

// ページ (page_id) のタブを、既定 → 設定 → data/ の順に重ねる。(右ほど強い)
//   defs        … ページの定義 (definitions/pages.js の PAGE_DEFS)
//   config_tabs … 設定の tabs ({ ページの id: { selected, list } })
//   data_pages  … data/ui/pages.json の中身 ({ ページの id: { frame, tabs } })。undefined・null・オブジェクトでないときは、無いのと同じ
//   warn        … normalizePage に渡す、警告を出す関数
// どれも無いページは、{ selected: null, list: [] }。(既定が無いページを、data/ だけで足せる)
export function pageTabs (page_id, { defs, config_tabs, data_pages, warn } = {}) {
    const base = mergeTabs(defs?.[page_id]?.tabs, config_tabs?.[page_id]);

    const own = data_pages!==null && typeof data_pages==='object' && !Array.isArray(data_pages) ? data_pages[page_id] : undefined;

    if (own === undefined)
        return base;

    return mergeTabs(base, normalizePage(own, page_id, warn)?.tabs);
}

// アプリが config の registry.panels で足すパネルの名前を確かめる。(resolveConfig が、起動時に呼ぶ)
//   builtin_names … ihub.core の登録表の名前の一覧 (PANEL_NAMES)
//   panels        … アプリの registry.panels ({ 名前: 部品 })。無いときは何もしない
// 名前の書き方は、data/ui/pages のスキーマの panel と同じ (大文字で始まる英数字)。
// ihub.core の名前とぶつかるものは、黙って入れ替えず、エラーで止める。(ihub.core が後から同じ名前を足したときも、気づける)
export function checkRegistryPanels (builtin_names, panels) {
    if (panels===undefined || panels===null)
        return;

    if (typeof panels!=='object' || Array.isArray(panels))
        throw new Error('IHub の設定の registry.panels は、{ 名前: 部品 } のオブジェクトにしてください。');

    for (const [name, Panel] of Object.entries(panels)) {
        if (!/^[A-Z][A-Za-z0-9]*$/.test(name))
            throw new Error(`IHub の設定の registry.panels の名前 "${name}" は、大文字で始まる英数字にしてください。(例: AppDfd)`);

        if (builtin_names.includes(name))
            throw new Error(`IHub の設定の registry.panels の ${name} は、iHub のパネルと同じ名前です。アプリの名前を前に付けるなどして、別の名前にしてください。(例: App${name})`);

        if (!Panel)
            throw new Error(`IHub の設定の registry.panels の ${name} に、部品がありません。`);
    }
}
