import React from 'react';

import Alert from '@mui/material/Alert';

// 図のインスペクタ (colonoscope の ModelInspector) の幅。コンテンツエリアの右端に、上から下まで出す。
export const INSPECTOR_WIDTH = 320;

// 知らせの左の位置。サイドメニュー (左から 8〜73px、position: fixed) にかからない所。
// 艦橋の Schedule の知らせ・DiagramBoundary・WbsGutter と同じ 111px。
const LEFT = 111;

// 知らせと、上・右 (インスペクタ・コンテンツエリアの右端) とのすき間。
const GAP = 8;

// 図の上に出すエラーの知らせ。(公開しない) (yanqirenshi/iHub#344)
// 左はサイドメニューにかからない所から、右はインスペクタが開いているときは、その幅ぶん空ける。
// (知らせの全体 (アイコン・文・「閉じる」ボタン) が、サイドメニューにもインスペクタにも隠れないように)
// 図を包む Box (position: relative) の中に置く。
//
// 使っている所: 画面遷移図・システム構成図・艦橋の Overview・ER 図・TM の図。
// (艦橋の Schedule は、右上のボタンの下に出すので、自分で位置を決めている)
//
//   <DiagramErrorAlert error={error} inspector={!!current} onClose={()=> setError(null)}/>
export default function DiagramErrorAlert ({ error, inspector, onClose }) {
    if (!error)
        return null;

    return (
        <Alert severity="error" onClose={onClose}
               sx={{
                   position: 'absolute',
                   top: GAP,
                   left: LEFT,
                   right: inspector ? INSPECTOR_WIDTH + GAP : GAP,
                   whiteSpace: 'pre-wrap',
               }}>
          {error}
        </Alert>
    );
}
