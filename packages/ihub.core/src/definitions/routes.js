// ページの定義から、ルートの一覧を作る、素の関数。(import するのは tabs.js だけ。node --test で、そのまま検査できる)
// <PageRoutes> (components/assemblies/PageRoutes.js) が使う。(yanqirenshi/iHub#316)
import { normalizePage } from './tabs.js';

// ページの 1 件分 (path・frame・component・tabs など) を、既定 → 設定 → data/ の順に重ねる。(項目ごとの上書き。右ほど強い)
// pageRoutes と、Pages タブの出どころ (definitions/provenance.js) が、同じこの関数を使う。(重ね方を 2 つ書かない。yanqirenshi/iHub#328)
// 戻り値: { page, sources }。sources は、項目名 → その項目を決めた段 ('defs'・'config'・'data')
//   data_pages は、normalizePage を通す。(合わない項目は捨てて、warn を出す)
export function layerPage (id, { defs, config_pages, data_pages, warn = console.warn } = {}) {
    const isObject = (v)=> v!==null && typeof v==='object' && !Array.isArray(v);
    const data = isObject(data_pages) ? data_pages : {};
    const config = isObject(config_pages) ? config_pages : {};

    const own = data[id]===undefined ? null : normalizePage(data[id], id, warn);
    const page = {};
    const sources = {};

    for (const [source, layer] of [['defs', defs?.[id]], ['config', config[id]], ['data', own]]) {
        for (const key of Object.keys(layer || {})) {
            page[key] = layer[key];
            sources[key] = source;
        }
    }

    return { page, sources };
}

// ページの定義を、既定 → 設定 → data/ の順に重ねて、ルートの一覧を作る。(右ほど強い。重ね方は、項目ごとの上書き)
//   defs         … ページの定義 (definitions/pages.js の PAGE_DEFS)
//   config_pages … 設定のページの定義 ({ ページの id: { path, frame, component } })。いまの config には、置き場が無い
//   data_pages   … data/ui/pages.json の中身。undefined・null・オブジェクトでないときは、無いのと同じ。normalizePage を通すので、合わない項目は、捨てて warn を出す
//   warn         … 警告を出す関数。(既定は console.warn)
// 戻り値: [{ path, page_id, frame, component }]
//   path を持たないページは、ルートを作らない。(data/ でタブだけ重ねるページ)
//   path が配列のページは、要素ごとに 1 件 (同じ page_id)。並びは、ページの並び (defs → 設定・data/ で足したページ) の中の、path の並び
//   frame は、無ければ 'tabs'。frame が 'component' で component が無いページは、warn を出して、ルートにしない
//   同じ path を 2 つのページが持つときは、先のページを残して、warn を出す。(同じページの中の重なりも、同じ)
export function pageRoutes ({ defs, config_pages, data_pages, warn = console.warn } = {}) {
    const isObject = (v)=> v!==null && typeof v==='object' && !Array.isArray(v);
    const data = isObject(data_pages) ? data_pages : {};
    const config = isObject(config_pages) ? config_pages : {};

    const ids = [...new Set([...Object.keys(defs || {}), ...Object.keys(config), ...Object.keys(data)])];

    const owners = new Map();
    const routes = [];

    for (const id of ids) {
        const { page } = layerPage(id, { defs, config_pages: config, data_pages: data, warn });

        const paths = [page.path ?? []].flat();

        if (paths.length===0)
            continue;

        const frame = page.frame ?? 'tabs';

        if (frame==='component' && !page.component) {
            warn(`ページ ${id}: frame が component なのに、component がありません。ルートを作りません。`);
            continue;
        }

        for (const path of paths) {
            if (owners.has(path)) {
                warn(`ページ ${id}: path ${path} は、${owners.get(path)} が先に使っているので、読み飛ばします。`);
                continue;
            }

            owners.set(path, id);
            routes.push({ path, page_id: id, frame, component: frame==='component' ? page.component : null });
        }
    }

    return routes;
}
