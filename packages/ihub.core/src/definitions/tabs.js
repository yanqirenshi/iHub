// タブの定義を扱う、素の関数。(import しない。node --test で、そのまま検査できる)
// usePageTabs.js (hooks/) から、mergeTabs として公開している。(yanqirenshi/iHub#301)

// 既定のタブ (def) に、アプリのタブ (override。設定の tabs[pageId]) を重ねる。
//   selected … 上書きする
//   list     … code が同じものは差し替え、無いものは末尾に足す。{ code, hidden: true } は、そのタブを消す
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
            list[index] = tab;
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
