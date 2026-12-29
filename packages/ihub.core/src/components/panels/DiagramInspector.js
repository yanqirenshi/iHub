import React from 'react';

import DOMPurify from 'dompurify';
import Colonoscope, { getByPath, plainJson, resolveFields } from '@yanqirenshi/colonoscope';
// <markdown-viewer>・<markdown-editor> のカスタム要素を登録する。
import '@yanqirenshi/markdown.sitter';

import {
    DESCRIPTION_PATH, EDIT, PREVIEW,
    descriptionChanged, descriptionState, draftDescription, hasDescriptionTab, linkToNewTab,
} from './markdownDescription.js';

// 図のインスペクタ。(0.22.0 から。公開しない)
//
// colonoscope の ModelInspector と同じ props を受け、タブを「プロパティ」「説明」「JSON」の 3 枚にする。
//   - プロパティ … ModelInspector と同じフォーム。(「説明」の欄は、「説明」タブへ移すので外す)
//   - 説明       … 説明 (description) を Markdown で見る・書く。(@yanqirenshi/markdown.sitter)
//                   初めはプレビュー (<markdown-viewer>)。「編集」に切り替えると、エディタ (<markdown-editor>)。
//   - JSON       … ModelInspector と同じ。(_ で始まる項目を除いたレコード)
//
// 「説明」タブを出すのは、項目の一覧に、編集できる description があり、値が文字列か未設定のとき。(markdownDescription.js)
// 説明の無い要素 (説明の項目が無い・値が配列など) では、これまでどおり「プロパティ」「JSON」の 2 枚。
// colonoscope は変えず、公開している Colonoscope・resolveFields・plainJson で、タブを組む。
//
// d3.* で描く 7 つの図 (画面遷移図・システム構成図・艦橋の Overview・艦橋の Schedule・ER 図・TM・クラス図) が使う。
// fields は、ModelInspector と同じく、配列か、対象を受け取って配列を返す関数。(ER 図・TM・Schedule は、collection などを足して呼ぶ関数を渡す)
//
//   <DiagramInspector target={withDefaults(record)} fields={fieldsOf} title={titleOf}
//                     onApply={async (values)=> …保存… /* 失敗したら false を返す */}
//                     onClose={…} width={INSPECTOR_WIDTH} onWidthChange={…}/>
//
// onApply は、「プロパティ」の「適用」と、「説明」の「適用」({ description }) の両方で呼ぶ。
// 「説明」の「適用」は、onApply が false を返したら、保存できなかったとして、書きかけを残す。(それ以外は、プレビューに戻す)
export default function DiagramInspector (props) {
    const { target, fields, hide = [], override = {}, json = true, title, onApply, ...rest } = props;

    // 「説明」タブの状態。({ target, mode, text }。markdownDescription.js)
    // Colonoscope は、選んでいるタブの中身しか描かない (切り替えるとアンマウントする) ので、書きかけはここで持つ。
    const [description, setDescription] = React.useState(null);
    const [saving, setSaving] = React.useState(false);

    // 対象が替わったら (別のノードや線を選んだ・閉じた・保存して読み直した)、書きかけを捨てる。
    // (レンダー中の state の更新。Colonoscope が draft を作り直すのと同じやり方)
    if (description!==null && description.target!==target)
        setDescription(null);

    const state = descriptionState(description && description.target===target ? description : null, target);

    const list = target===null || target===undefined
        ? []
        : (typeof fields==='function' ? fields(target) : fields) || [];

    const withDescription = hasDescriptionTab(target, list);

    const tabs = [
        {
            key: 'props',
            label: 'プロパティ',
            fields: target===null || target===undefined
                ? []
                : resolveFields(target, list, withDescription ? [...hide, DESCRIPTION_PATH] : hide, override),
        },
    ];

    if (withDescription) {
        const update = (patch)=> setDescription(prev=> ({ ...descriptionState(prev, target), ...patch }));

        const apply = async ()=> {
            const saved = target;

            setSaving(true);

            let ok;

            try {
                ok = onApply ? await onApply({ [DESCRIPTION_PATH]: draftDescription(state, saved) }) : true;
            } finally {
                setSaving(false);
            }

            // 保存できなかったときは、書きかけを残す。(知らせは、図の側が出す)
            if (ok===false)
                return;

            // 保存できたら、プレビューに戻す。(読み直して対象が替わっていれば、もう捨ててある)
            setDescription(prev=> prev && prev.target===saved ? { target: saved, mode: PREVIEW, text: null } : prev);
        };

        tabs.push({
            key: 'description',
            label: '説明',
            content: ()=> (
                <DescriptionTab mode={state.mode}
                                text={draftDescription(state, target)}
                                changed={descriptionChanged(state, target)}
                                saving={saving}
                                onMode={(mode)=> update({ mode })}
                                onText={(text)=> update({ text })}
                                onApply={apply}/>
            ),
        });
    }

    if (json)
        tabs.push({
            key: 'json',
            label: 'JSON',
            content: (t)=> <pre style={styles.json}>{JSON.stringify(plainJson(t), null, 2)}</pre>,
        });

    // 見出しが空のときは id で代える。(ModelInspector と同じ。Colonoscope の既定は _id だけを見る)
    const safeTitle = (t)=> {
        const v = typeof title==='function' ? title(t) : title;

        if (typeof v==='string' && v!=='')
            return v;

        const id = getByPath(t, '_id') ?? getByPath(t, 'id');

        return id===undefined || id===null ? '' : String(id);
    };

    return <Colonoscope {...rest} target={target} title={safeTitle} tabs={tabs} onApply={onApply}/>;
}

// 「説明」タブの中身。(状態は持たない。DiagramInspector が持つ)
function DescriptionTab (props) {
    const { mode, text, changed, saving, onMode, onText, onApply } = props;

    return (
        <div className="ihub-description" style={styles.root}>
          <div className="ihub-description__modes" style={styles.modes}>
            {MODES.map(([key, label])=> (
                <button key={key}
                        type="button"
                        className={'ihub-description__mode' + (key===mode ? ' is-active' : '')}
                        style={key===mode ? { ...styles.mode, ...styles.modeActive } : styles.mode}
                        aria-pressed={key===mode}
                        onClick={()=> onMode(key)}>
                  {label}
                </button>
            ))}
          </div>

          <div className="ihub-description__main" style={styles.main}>
            {mode===EDIT
             ? <Editor value={text} onChange={onText}/>
             : (text.trim()===''
                ? <div className="ihub-description__empty" style={styles.empty}>説明はありません。</div>
                : <Viewer markdown={text}/>)}
          </div>

          <div className="ihub-description__foot" style={styles.foot}>
            <button type="button"
                    className="ihub-description__apply"
                    style={changed && !saving ? styles.apply : styles.applyDisabled}
                    disabled={!changed || saving}
                    onClick={onApply}>
              適用
            </button>
          </div>
        </div>
    );
}

const MODES = [[PREVIEW, 'プレビュー'], [EDIT, '編集']];

// カスタム要素には、React 18 が属性でしか渡さないので、ref からプロパティで入れる。
function Viewer ({ markdown }) {
    const ref = React.useRef(null);

    React.useLayoutEffect(()=> {
        const el = ref.current;

        if (!el)
            return;

        // 先に sanitize を入れる。(markdown を入れると、描き直す)
        el.sanitize = sanitizeHtml;
        el.markdown = markdown;
    }, [markdown]);

    return <markdown-viewer ref={ref} style={styles.fill}></markdown-viewer>;
}

function Editor ({ value, onChange }) {
    const ref = React.useRef(null);

    const change = React.useRef(onChange);
    change.current = onChange;

    // 入力のたびに入れ直すと、カーソルが末尾へ飛ぶので、違うときだけ入れる。
    React.useLayoutEffect(()=> {
        const el = ref.current;

        if (el && el.value!==value)
            el.value = value;
    }, [value]);

    React.useEffect(()=> {
        const el = ref.current;

        if (!el)
            return undefined;

        const onInput = ()=> change.current(el.value);

        el.addEventListener('input', onInput);
        el.focus();

        return ()=> el.removeEventListener('input', onInput);
    }, []);

    return <markdown-editor ref={ref} placeholder="説明 (Markdown)" style={styles.fill}></markdown-editor>;
}

// 描画した HTML を、DOMPurify に通してから入れる。(markdown.sitter の既定は素通しで、marked は生の HTML を通すため)
// リンクは、新しいタブで開くようにする。フックは、この部品だけの DOMPurify に付ける。(ほかで使う DOMPurify に効かないように)
let purifier = null;

function sanitizeHtml (html) {
    if (!purifier) {
        purifier = DOMPurify(window);
        purifier.addHook('afterSanitizeAttributes', linkToNewTab);
    }

    return purifier.sanitize(html);
}

// 見た目は colonoscope に合わせる。
// Colonoscope の本文 (.colonoscope__body) は padding: 14px 16px・overflow-y: auto・縦の flex。
// 「説明」タブは、その padding を打ち消して本文一杯に広げ、スクロールはビューア / エディタの側で起こす。(「適用」は下に残る)
const styles = {
    root: {
        flex: '1 1 auto', minHeight: 0, margin: '-14px -16px',
        display: 'flex', flexDirection: 'column',
        // markdown.sitter の CSS 変数。(インスペクタの幅 220〜640px に合わせる)
        '--md-padding': '12px 16px',
        '--md-max-width': 'none',
        '--md-font-size': '13px',
        '--md-line-height': '1.7',
        '--md-h1-size': '19px',
        '--md-h2-size': '16px',
        '--md-h3-size': '14px',
        '--md-h4-size': '13px',
        '--md-code-font-size': '12px',
        '--md-editor-padding': '12px 16px',
        '--md-editor-font-size': '13px',
    },
    modes: {
        display: 'flex', padding: '8px 16px',
        borderBottom: '1px solid #e3e7ee',
    },
    mode: {
        border: '1px solid #d0d0d0', background: '#ffffff', color: '#6b7280',
        padding: '3px 12px', fontSize: 12, cursor: 'pointer',
        marginLeft: -1,
    },
    modeActive: {
        border: '1px solid #1976d2', background: '#1976d2', color: '#ffffff',
        position: 'relative',
    },
    // height: 0 で、本文の長さを、外 (Colonoscope の縦の flex) の高さの計算に入れない。(残りの高さだけを使う)
    // 入れると、本文が長いとき、Colonoscope のタブの帯 (overflow-x: auto なので縮められる) が潰れる。
    main: {
        flex: '1 1 auto', height: 0, minHeight: 0,
        display: 'flex', flexDirection: 'column',
    },
    fill: {
        display: 'block', flex: '1 1 auto', minHeight: 0,
    },
    empty: {
        padding: '12px 16px', fontSize: 13, color: '#9ca3af',
    },
    // colonoscope の「適用」と同じ。(.colonoscope__foot・.colonoscope__apply)
    foot: {
        padding: '12px 16px', borderTop: '1px solid #e3e7ee',
        display: 'flex', justifyContent: 'flex-end',
    },
    apply: {
        border: '1px solid #1976d2', background: '#1976d2', color: '#ffffff',
        borderRadius: 6, padding: '6px 16px', fontSize: 13, cursor: 'pointer',
    },
    applyDisabled: {
        border: '1px solid #cccccc', background: '#eeeeee', color: '#999999',
        borderRadius: 6, padding: '6px 16px', fontSize: 13, cursor: 'default',
    },
    // ModelInspector の JSON タブと同じ。
    json: {
        margin: 0, fontSize: 12, lineHeight: 1.6,
        whiteSpace: 'pre-wrap', wordBreak: 'break-all',
    },
};
