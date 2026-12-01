// WBS の説明 (description) を、表の 1 つのセルに出す形にする。(0.13.0 から。yanqirenshi/iHub#258)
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
