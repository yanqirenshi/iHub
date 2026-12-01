// WBS の説明 (description) を、画面に出す形にする。(0.13.0 から)
//   表 (WBSTable) のセル … はじめの段落だけ。(firstParagraph。yanqirenshi/iHub#258)
//   見出し (HeadWbsPage) … 配列なら、段落ごとに全部。(descriptionParagraphs。yanqirenshi/iHub#260)
//
// ただの関数。(ほかのファイルを読み込まない。node --test で、そのまま確かめる)
// WBS の description は、スキーマで「文字列、または段落ごとの文字列の配列」を許している。(ihub.srv の schemas/wbs/*.schema.json)

// 説明のはじめの段落。
//   文字列 … そのまま。
//   配列   … 第 1 要素。(空の配列は undefined。表のセルでは空になる)
//   無い   … そのまま。(undefined・null)
export function firstParagraph (description) {
    if (Array.isArray(description))
        return description[0];

    return description;
}

// 説明が配列のときの、段落の一覧。(見出しで、1 つの要素を 1 つの段落にして、上から順に出す)
//   配列     … 文字列の要素だけを、順に。空の文字列 (空白だけのものも) は、段落にしない。(空の配列・全部が空なら [])
//   配列でない … null。(文字列・無いときは、呼ぶ側が、これまでどおりに出す)
export function descriptionParagraphs (description) {
    if (!Array.isArray(description))
        return null;

    return description.filter((p)=> typeof p === 'string' && p.trim() !== '');
}
