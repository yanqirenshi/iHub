// サイドメニューの項目 (page・url) を扱う、素の関数。(import するのは routes.js だけ。node --test で、そのまま検査できる)
// Frame.js (components/assemblies/frames/) が使う。(yanqirenshi/iHub#322)
import { pageRoutes } from './routes.js';

const noop = ()=> {};

// ページの id → そのページの URL (path の先頭) の表。
// 重ね方 (既定 → 設定 → data/ui/pages) は、ルートを作る pageRoutes と同じものを使う。(2 つ書かない)
// path の無いページ・path が重なって、ルートにならなかったページは、入らない。
// 警告は、ルートを作るときに PageRoutes が出すので、ここでは出さない。(warn で差し替えられる)
export function pagePaths ({ defs, config_pages, data_pages, warn = noop } = {}) {
    const paths = new Map();

    for (const route of pageRoutes({ defs, config_pages, data_pages, warn }))
        if (!paths.has(route.page_id))
            paths.set(route.page_id, route.path);

    return paths;
}

// メニューのページ ([{ label, items }]) の項目に、url を付ける。
//   項目の page (ページの id) があれば、そのページの path (配列なら先頭) を url にする。(page が url より先)
//   page が解けないとき (どのページの定義にも無い・path が無い・先頭の path に :パラメータがある・page が文字列でない) は、
//   項目の url があればそれを使う。無ければ、warn を出して、その項目を外す。(押しても開けない項目を出さない)
//   page も url も無い項目も、warn を出して外す。
//   url だけの項目は、そのまま。(これまでどおり)
// 戻り値: 新しいページの配列。(もとのページ・項目は、書き換えない。項目の page は残す。強調の判定に使う)
//   warn は、警告を出す関数。(既定は console.warn)
export function resolveMenuPages (pages, { defs, config_pages, data_pages, warn = console.warn } = {}) {
    if (!Array.isArray(pages))
        return [];

    // page を書いた項目が 1 つも無いときは、ページの定義を引かない。
    const has_page = pages.some(p=> p?.items?.some(i=> i && i.page !== undefined));
    const paths = has_page ? pagePaths({ defs, config_pages, data_pages }) : new Map();

    return pages.map(page=> ({
        ...page,
        items: (page?.items || []).flatMap(item=> {
            const where = `メニュー ${page?.label ?? ''} の項目 ${item?.code ?? ''}`.trim();
            const has_url = typeof item?.url==='string' && item.url.length > 0;

            if (!item || typeof item!=='object') {
                warn(`${where}: 項目がオブジェクトではないので、外します。`);
                return [];
            }

            if (item.page === undefined) {
                if (has_url)
                    return [item];

                warn(`${where}: page も url もないので、外します。`);
                return [];
            }

            let reason = null;

            if (typeof item.page !== 'string') {
                reason = `page が文字列ではありません。(${JSON.stringify(item.page)})`;
            } else if (!paths.has(item.page)) {
                reason = `page ${item.page} の path が分かりません。(ページの定義に無いか、path がありません)`;
            } else if (paths.get(item.page).includes(':')) {
                reason = `page ${item.page} の path (${paths.get(item.page)}) に :パラメータがあり、押しても開けません。`;
            }

            if (!reason)
                return [{ ...item, url: paths.get(item.page) }];

            if (has_url)
                return [item];

            warn(`${where}: ${reason} url も無いので、外します。`);
            return [];
        }),
    }));
}

// サイドメニューで強調する項目の code を決める。(menubook は選択中の項目を自分では決めず、渡した code を強調するだけ。#6)
// 決める順:
//   1. いま出しているページの id (page_id) と、page が同じ項目。開いているメニューのページ (current_label) の中を先に探し、無ければほかのメニューのページ
//   2. URL の先頭 (/business/xxx なら /business) と、項目の url が同じ項目 (pages は、resolveMenuPages を通したもの)
//   3. 先頭の項目。(メニューにないページ・個人の設定で隠した項目のページ。menubook は、メニューにない code を渡すと落ちる)
// 戻り値: 項目の code。項目が 1 つも無いときは undefined
export function selectedItemCode (pages, { pathname = '/', page_id = null, current_label } = {}) {
    // 開いているメニューのページを先に。
    const ordered = [...pages.filter(p=> p.label===current_label), ...pages.filter(p=> p.label!==current_label)];

    if (page_id) {
        for (const page of ordered) {
            const item = page.items.find(i=> i.page===page_id);

            if (item)
                return item.code;
        }
    }

    const root_path = '/' + (pathname.split('/')[1] || '');

    for (const page of pages) {
        const item = page.items.find(i=> i.url===root_path);

        if (item)
            return item.code;
    }

    return pages.flatMap(page=> page.items)[0]?.code;
}
