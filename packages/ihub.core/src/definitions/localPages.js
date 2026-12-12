// local/pages (自分だけの、タブの表示/非表示・並び・初めに開くタブ) を編集するための、素の関数。(import するのは tabs.js だけ。node --test で、そのまま検査できる)
// Pages タブの編集の画面 (components/panels/account/PageTabsEditor.js) が使う。(yanqirenshi/iHub#328 の 4-B)
//
// 重ね方は、タブを実際に重ねる関数 (tabs.js の pageTabsWithSources) と同じものを使い、ここでは書かない。
//   base      … local/pages を重ねる前のタブ ({ tabs, sources })。pageTabsWithSources(id, { ...opts, local_pages: undefined })
//   effective … local/pages を重ねたあとのタブ。pageTabsWithSources(id, { ...opts, local_pages })
// 下書き (draft) は、画面の中で持つ。保存するまで、ファイルには書かない。
//   draft = { page_id, order: [タブの code (隠したタブも含む。画面に出す並び)], hidden: [隠したタブの code], selected: 初めに開くタブの code か null }
import { normalizeLocalPage, isProtectedTab } from './tabs.js';

const codesOf = (tabs)=> (Array.isArray(tabs?.list) ? tabs.list : []).map(t=> t.code);

// 下書きを始める。(いまの local/pages を重ねた結果 (effective) から作る。隠したタブは、元の並びで、後ろに足す)
export function startDraft (page_id, { base, effective }) {
    const base_codes = codesOf(base.tabs);
    const shown = codesOf(effective.tabs);
    const hidden = base_codes.filter(code=> !shown.includes(code));

    return {
        page_id,
        order: [...shown, ...hidden],
        hidden,
        selected: effective.tabs.selected ?? null,
    };
}

const visible = (draft)=> draft.order.filter(code=> !draft.hidden.includes(code));

// 隠せるか。(隠せないタブ・最後の 1 つは、隠せない)
export function canHide (draft, code) {
    return !isProtectedTab(draft.page_id, code)
        && draft.order.includes(code)
        && !draft.hidden.includes(code)
        && visible(draft).length > 1;
}

// タブを隠す。(隠せないときは、そのまま返す。初めに開くタブを隠したときは、残った先頭のタブにする)
export function hideTab (draft, code) {
    if (!canHide(draft, code))
        return draft;

    const next = { ...draft, hidden: [...draft.hidden, code] };

    return draft.selected===code ? { ...next, selected: visible(next)[0] ?? null } : next;
}

// 隠したタブを、出す。
export function showTab (draft, code) {
    if (!draft.hidden.includes(code))
        return draft;

    const next = { ...draft, hidden: draft.hidden.filter(c=> c!==code) };

    return next.selected ? next : { ...next, selected: visible(next)[0] ?? null };
}

// 動かせるか。(隠せないタブは、動かさない。出ているタブの中の、上下の端は動かせない)
export function canMove (draft, code, delta) {
    if (isProtectedTab(draft.page_id, code) || draft.hidden.includes(code))
        return false;

    const shown = visible(draft);
    const i = shown.indexOf(code);

    return i >= 0 && i + delta >= 0 && i + delta < shown.length;
}

// タブを、上 (delta=-1)・下 (delta=1) に 1 つ動かす。(出ているタブの中で、隣と入れ替える。隠したタブは、とばす)
export function moveTab (draft, code, delta) {
    if (!canMove(draft, code, delta))
        return draft;

    const shown = visible(draft);
    const other = shown[shown.indexOf(code) + delta];
    const order = [...draft.order];
    const i = order.indexOf(code);
    const j = order.indexOf(other);

    order[i] = other;
    order[j] = code;

    return { ...draft, order };
}

// 初めに開くタブを決める。(出ているタブだけ)
export function selectTab (draft, code) {
    return visible(draft).includes(code) ? { ...draft, selected: code } : draft;
}

// 下書きから、保存する local/pages の 1 ページ分を作る。(既定 (base) との違いだけ。違いが無ければ null)
//   hidden   … 隠したタブ。(base のタブだけ。隠せないタブは、入れない)
//   order    … 出ているタブの並びが、base と違うときだけ。(出ているタブの全部を、並べて書く)
//   selected … 何も書かないときに開くタブ (base の初めのタブ。それが隠れていれば、出ている先頭) と違うときだけ。
export function draftToLocalPage (base, draft) {
    const base_codes = codesOf(base.tabs);
    const hidden = base_codes.filter(code=> draft.hidden.includes(code) && !isProtectedTab(draft.page_id, code));
    const shown = [...draft.order.filter(code=> base_codes.includes(code) && !hidden.includes(code)),
                   ...base_codes.filter(code=> !hidden.includes(code) && !draft.order.includes(code))];
    const base_shown = base_codes.filter(code=> !hidden.includes(code));

    const tabs = {};

    // 何も書かないときに開くタブ。(重ねるときも、初めのタブが隠れていたら、並べたあとの先頭のタブになる)
    const implicit = shown.includes(base.tabs.selected) ? base.tabs.selected : (shown[0] ?? null);

    if (draft.selected && shown.includes(draft.selected) && draft.selected!==implicit)
        tabs.selected = draft.selected;

    if (shown.some((code, i)=> code!==base_shown[i]))
        tabs.order = shown;

    if (hidden.length > 0)
        tabs.list = hidden.map(code=> ({ code, hidden: true }));

    return Object.keys(tabs).length===0 ? null : { tabs };
}

// local/pages の 1 ページ分 (page。null は「無い」) の確かめ。(ihub.srv の schemas/local/pages.schema.json・rules と同じ決まり)
//   normalizeLocalPage の警告を、そのままエラーにする (決まりを 2 つ書かない) のに加えて、list のタブの code の重なりを見る。
//   base を渡すと、書いた code が、base のタブにあることも見る。(selected は、隠したタブを指さない)
// 戻り値: エラーの文の配列。(空なら、保存してよい)
export function checkLocalPage (page_id, page, base = null) {
    if (page===null || page===undefined)
        return [];

    const errors = [];
    const normalized = normalizeLocalPage(page, page_id, (message)=> errors.push(message));

    if (!normalized)
        return errors;

    const list = Array.isArray(page?.tabs?.list) ? page.tabs.list : [];
    const seen = new Set();

    for (const tab of list) {
        if (seen.has(tab?.code))
            errors.push(`local/pages ${page_id}: タブの code が重なっています。(code=${tab.code})`);

        seen.add(tab?.code);
    }

    if (base) {
        const base_codes = codesOf(base.tabs);
        const hidden = (normalized.tabs?.list || []).filter(t=> t.hidden).map(t=> t.code);

        for (const code of [...(normalized.tabs?.order || []), ...(normalized.tabs?.list || []).map(t=> t.code), ...(normalized.tabs?.selected ? [normalized.tabs.selected] : [])])
            if (!base_codes.includes(code))
                errors.push(`local/pages ${page_id}: タブ ${code} はありません。`);

        for (const code of hidden)
            if (isProtectedTab(page_id, code))
                errors.push(`local/pages ${page_id}: タブ ${code} は、隠せません。`);

        if (base_codes.length > 0 && base_codes.every(code=> hidden.includes(code)))
            errors.push(`local/pages ${page_id}: すべてのタブを隠すことはできません。`);

        if (normalized.tabs?.selected && hidden.includes(normalized.tabs.selected))
            errors.push(`local/pages ${page_id}: 初めに開くタブ ${normalized.tabs.selected} は、隠されています。`);
    }

    return [...new Set(errors)];
}

// PATCH (JSON Merge Patch) の本文を作る。(ページ 1 件分)
//   page     … 保存する、1 ページ分。null なら、そのページの local/pages を消す。({ [page_id]: null })
//   raw_page … いま、local/pages に書いてある、そのページの中身。(書いてあって、page に無い項目は、null で消す。
//              JSON Merge Patch は、書かなかった項目を、そのまま残すので、「元に戻した」項目が残らないようにする。
//              手で書かれた、知らない項目 (path など) も、ここで消えるので、保存が合わない形で止まらない)
export function localPagePatch (page_id, page, raw_page = undefined) {
    if (!page)
        return { [page_id]: null };

    const isObject = (v)=> v!==null && typeof v==='object' && !Array.isArray(v);
    const raw = isObject(raw_page) ? raw_page : {};
    const raw_tabs = isObject(raw.tabs) ? raw.tabs : {};

    const out = {};

    for (const key of Object.keys(raw))
        if (key!=='tabs')
            out[key] = null;

    const tabs = {};

    for (const key of Object.keys(raw_tabs))
        tabs[key] = null;

    for (const key of ['selected', 'order', 'list'])
        tabs[key] = page.tabs?.[key] ?? null;

    out.tabs = tabs;

    return { [page_id]: out };
}

// 下書きが、いまの local/pages (effective) から変わったか。(保存のボタンを出すか)
export function draftChanged (base, effective, draft) {
    const now = startDraft(draft.page_id, { base, effective });

    return JSON.stringify(draftToLocalPage(base, draft)) !== JSON.stringify(draftToLocalPage(base, now));
}

// 保存 (PATCH) が失敗したときに、画面に出す文。(error は、RTK Query の error ({ status, data: { message, errors } }))
//   412 … 読み込んだあとに、ほかで書き換えられた (If-Match が合わない)。読み込み直してもらう
//   404 … ihub.srv が古くて、local/pages のコレクションが無い。ihub.srv を上げてもらう
//   400 … ihub.srv の検査に合わなかった。ihub.srv の文を、そのまま添える
export function saveErrorMessage (error) {
    const status = error?.status;

    if (status===412)
        return '読み込んだあとに、ほかで変更されています。読み込み直してください。';

    if (status===404)
        return 'この ihub.srv は、local/pages (自分だけの表示) に対応していません。ihub.srv を上げてください。';

    if (status===400)
        return ['保存できませんでした。(データの形が合いません)', error?.data?.message, ...(error?.data?.errors || [])].filter(Boolean).join('\n');

    return `保存できませんでした。API サーバーが起動しているか、確かめてください。(${status ?? ''})`;
}
