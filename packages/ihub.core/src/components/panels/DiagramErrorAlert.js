import React from 'react';

import Alert from '@mui/material/Alert';

// 知らせの左の位置。サイドメニュー (左から 8〜73px、position: fixed) にかからない所。
// 艦橋の Schedule・DiagramBoundary・WbsGutter と同じ 111px。
const LEFT = 111;

// 知らせと、上・左右 (インスペクタ・コンテンツエリアの端) とのすき間。
const GAP = 8;

// 知らせの、いちばん狭い幅。(アイコン・文・「閉じる」ボタンが並ぶ幅)
// 画面が狭く、インスペクタが広くて、この幅が取れないときは、知らせをインスペクタの上に重ねて、この幅を取る。
// (左は LEFT のまま。サイドメニューにはかけない。インスペクタ (z-index 5) より上に出すので、知らせの全体が見え、「閉じる」も押せる)
const MIN_WIDTH = 240;

// インスペクタ (z-index 5) より上。(サイドメニューは、もっと上)
const Z_INDEX = 6;

// 図の上に出す知らせ。(公開しない) (yanqirenshi/iHub#344・#350)
// 左はサイドメニューにかからない所から、右はインスペクタが開いているときは、そのいまの幅ぶん空ける。
// (知らせの全体 (アイコン・文・「閉じる」ボタン) が、サイドメニューにもインスペクタにも隠れないように)
// 図を包む Box (position: relative) の中に置く。
//
//   error:          知らせの文。空なら何も出さない。
//   severity:       MUI の Alert の severity。(既定 'error')
//   inspectorWidth: インスペクタのいまの幅。閉じているときは 0。(useInspectorWidth で持つ)
//   top:            上の位置。(既定 8px。艦橋の Schedule は、右上のボタンの下に出すので 56)
//
// 使っている所: 画面遷移図・システム構成図・艦橋の Overview・艦橋の Schedule・ER 図・TM の図・クラス図。
//
//   <DiagramErrorAlert error={error} inspectorWidth={current ? inspectorWidth : 0} onClose={()=> setError(null)}/>
export default function DiagramErrorAlert ({ error, severity = 'error', inspectorWidth = 0, top = GAP, onClose }) {
    if (!error)
        return null;

    const right = inspectorWidth > 0 ? inspectorWidth + GAP : GAP;

    return (
        <Alert severity={severity} onClose={onClose}
               sx={{
                   position: 'absolute',
                   top,
                   left: LEFT,
                   right: `min(${right}px, calc(100% - ${LEFT + MIN_WIDTH}px))`,
                   zIndex: Z_INDEX,
                   whiteSpace: 'pre-wrap',
               }}>
          {error}
        </Alert>
    );
}
