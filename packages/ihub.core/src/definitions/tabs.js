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
