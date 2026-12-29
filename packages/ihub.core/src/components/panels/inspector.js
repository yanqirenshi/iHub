import React from 'react';

// 図のインスペクタ (DiagramInspector。中は colonoscope) の、初めの幅。(公開しない)
// コンテンツエリアの右端に、上から下まで出す。左端のドラッグで、220〜640px に変えられる。(colonoscope の既定)
export const INSPECTOR_WIDTH = 320;

// インスペクタのいまの幅を持つ。(yanqirenshi/iHub#350)
// DiagramInspector の width には INSPECTOR_WIDTH (初めの幅) を、onWidthChange には返した setter を渡す。
// 幅は、エラーの知らせ (DiagramErrorAlert) や図の右上のボタンを、インスペクタの左へずらすのに使う。
//
// colonoscope は、閉じている間 (target が null) も部品を残し、ドラッグで変えた幅を覚えている。
// こちらも図の部品の state で持つので、閉じて開き直しても、2 つの幅は合ったまま。
//
//   const [inspectorWidth, setInspectorWidth] = useInspectorWidth();
//   <DiagramInspector width={INSPECTOR_WIDTH} onWidthChange={setInspectorWidth} … />
//   <DiagramErrorAlert error={error} inspectorWidth={current ? inspectorWidth : 0} … />
export function useInspectorWidth () {
    return React.useState(INSPECTOR_WIDTH);
}
