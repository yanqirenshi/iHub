// 図のインスペクタの「説明」タブ (DiagramInspector) の、画面を持たない部分。(0.22.0 から。公開しない)
// ほかのファイルを読み込まない、ただの関数なので、node --test でそのまま確かめる。(test/markdownDescription.test.mjs)

// 説明の項目の path。(model.* の fieldsOf が返す { path: 'description', label: '説明', type: 'textarea' })
export const DESCRIPTION_PATH = 'description';

// 「説明」タブの中の表示。
export const PREVIEW = 'preview';
export const EDIT = 'edit';

// 「説明」タブを出すか。
//   - 項目の一覧に、path が description の、編集できる (readonly でない) 項目がある
//   - 値が、文字列か、未設定 (undefined・null)
// 値が配列などのときは出さない。(colonoscope の ModelInspector が、入力欄を出さないのと同じ扱い)
export function hasDescriptionTab (target, fields) {
    if (target===null || target===undefined || !Array.isArray(fields))
        return false;

    const field = fields.find(f=> f && f.path===DESCRIPTION_PATH);

    if (!field || (field.type || 'readonly')==='readonly')
        return false;

    const value = target[DESCRIPTION_PATH];

    return value===undefined || value===null || typeof value==='string';
}

// 保存されている説明。(未設定は空の文字列)
export function savedDescription (target) {
    const value = target ? target[DESCRIPTION_PATH] : undefined;

    return typeof value==='string' ? value : '';
}

// 「説明」タブの状態: { target, mode, text }
//   target … この状態を作ったときの対象。(インスペクタに渡したレコード)
//   mode   … PREVIEW か EDIT
//   text   … 書きかけの内容。null は、書きかけが無い (保存されている説明のまま)
//
// 対象が替わったら (別のノードや線を選んだ・閉じた・保存して読み直した)、書きかけを捨てて、プレビューに戻す。
// (colonoscope の「プロパティ」タブが、対象が替わると入力を作り直すのと同じ扱い)
export function descriptionState (state, target) {
    if (state && state.target===target)
        return state;

    return { target, mode: PREVIEW, text: null };
}

// いま見せる (編集する) 説明。書きかけがあれば、それ。
export function draftDescription (state, target) {
    return state && state.target===target && typeof state.text==='string'
        ? state.text
        : savedDescription(target);
}

// 「適用」を押せるか。(書きかけが、保存されている説明と違う)
// 前後の空白を除く・空にすると消す、は model.* が保存のときにする。ここでは、そのまま比べる。
export function descriptionChanged (state, target) {
    return draftDescription(state, target)!==savedDescription(target);
}

// DOMPurify の afterSanitizeAttributes のフック。説明の中のリンクを、新しいタブで開くようにする。
// (同じタブで開くと、iHub の画面から離れるため)
export function linkToNewTab (node) {
    if (!node || node.tagName!=='A' || typeof node.hasAttribute!=='function' || !node.hasAttribute('href'))
        return;

    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer');
}
