import React from 'react';

import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';

// 図を描く部品 (d3.* で描く所) の、エラーの受け皿。(yanqirenshi/iHub#265)
// 図のライブラリが例外を投げても、消えるのは図の所だけにする。(ヘッダー・ナビ・タブ・インスペクタは残る)
// 描くときの例外 (render と、useEffect の中の r.data(data) など) を受け止める。
// d3 のイベントの中 (ドラッグ・クリック) と、非同期の中の例外は、React の受け皿には届かない。
//
// resetKey が変わったら (データが変わったら)、エラーを消して、もう一度描いてみる。(エラーのまま固まらないように)
// resetKey は、図に渡すデータ (useDiagramData の data など)。配列のときは、要素ごとに比べる。
// gutter は、知らせの左右の余白。既定はページの図に合わせて、サイドメニューにかからない幅。(Schedule の「予定がありません」と同じ)
// 公開している parts/ErrorBoundary は、props と動きを変えないため、図にはこちらを使う。(公開しない)
//
//   <DiagramBoundary name="TM の図" resetKey={data}>
//     <Diagram .../>
//   </DiagramBoundary>
export default class DiagramBoundary extends React.Component {
    constructor (props) {
        super(props);
        this.state = { failed: false, error: null, resetKey: props.resetKey };
    }

    static getDerivedStateFromError (error) {
        return { failed: true, error };
    }

    // データが変わったら、エラーを消す。(子は作り直されるので、もう一度描く)
    static getDerivedStateFromProps (props, state) {
        if (!sameKey(props.resetKey, state.resetKey))
            return { failed: false, error: null, resetKey: props.resetKey };

        return null;
    }

    componentDidCatch (error, info) {
        console.error(error, info);
    }

    render () {
        const { failed, error } = this.state;

        if (!failed)
            return this.props.children;

        return (
            <Box sx={{ width: '100%', height: '100%', pt: 2, px: this.props.gutter ?? '111px', boxSizing: 'border-box', overflow: 'auto' }}>
              <Alert severity="warning" sx={{ whiteSpace: 'pre-wrap' }}>
                <AlertTitle>{`${this.props.name || '図'}を描けませんでした。`}</AlertTitle>
                {messageOf(error)}
                {'\n\n'}
                データを直すと、もう一度描きます。(ほかのタブ・ページには、そのまま移れます)
              </Alert>
            </Box>
        );
    }
}

// resetKey が同じか。(配列は、要素ごとに比べる)
function sameKey (a, b) {
    if (Array.isArray(a) && Array.isArray(b))
        return a.length===b.length && a.every((x, i)=> x===b[i]);

    return a===b;
}

// 例外のメッセージ。(原因のデータを探す手がかりにする)
function messageOf (error) {
    if (error instanceof Error)
        return `${error.name}: ${error.message}`;

    return String(error);
}
